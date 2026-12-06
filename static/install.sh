#!/bin/sh
set -eu

main() {
  release_base="${POPPET_RELEASE_BASE_URL:-https://github.com/poppet-bot/poppet/releases}"
  version="${POPPET_VERSION:-}"
  install_dir="${POPPET_INSTALL_DIR:-$HOME/.local/bin}"

  while [ "$#" -gt 0 ]; do
    case "$1" in
      -v|--version)
        [ "$#" -ge 2 ] || die "Missing value for $1"
        version="$2"
        shift 2
        ;;
      -d|--dir)
        [ "$#" -ge 2 ] || die "Missing value for $1"
        install_dir="$2"
        shift 2
        ;;
      -h|--help)
        usage
        return 0
        ;;
      *)
        die "Unknown option: $1 (run with --help for usage)"
        ;;
    esac
  done

  need_cmd curl
  need_cmd tar
  need_cmd awk

  target=$(detect_target)
  tag=$(resolve_tag "$release_base" "$version")
  archive="poppet-${tag}-${target}.tar.gz"

  tmp_dir=$(mktemp -d "${TMPDIR:-/tmp}/poppet-install.XXXXXX")
  staged=""
  trap 'rm -rf -- "$tmp_dir" ${staged:+"$staged"}' EXIT INT TERM

  download_url="${release_base}/download/${tag}/${archive}"
  sums_url="${release_base}/download/${tag}/SHA256SUMS"

  printf 'Downloading poppet %s (%s)...\n' "$tag" "$target"
  curl -fsSL -o "$tmp_dir/$archive" "$download_url"
  curl -fsSL -o "$tmp_dir/SHA256SUMS" "$sums_url"

  verify_checksum "$tmp_dir/$archive" "$tmp_dir/SHA256SUMS" "$archive"

  mkdir -p "$tmp_dir/extract"
  tar -xzf "$tmp_dir/$archive" -C "$tmp_dir/extract"

  if [ ! -f "$tmp_dir/extract/poppet" ]; then
    die "Archive did not contain a poppet executable"
  fi

  mkdir -p "$install_dir"

  was_installed=0
  if [ -e "$install_dir/poppet" ]; then
    was_installed=1
  fi

  staged="$install_dir/.poppet.$$"
  cp "$tmp_dir/extract/poppet" "$staged"
  chmod 0755 "$staged"
  mv -f "$staged" "$install_dir/poppet"
  staged=""

  printf 'Installed poppet %s to %s/poppet\n' "$tag" "$install_dir"

  if [ "$target" = "linux-arm64-musl" ]; then
    if [ ! -e /usr/lib/libgcc_s.so.1 ] || [ ! -e /usr/lib/libstdc++.so.6 ]; then
      printf 'Note: Alpine/musl builds require libgcc and libstdc++ at runtime (apk add libgcc libstdc++).\n'
    fi
  fi

  case ":${PATH:-}:" in
    *":$install_dir:"*) ;;
    *)
      printf '\n%s is not in your PATH. Add it to your shell profile, for example:\n' "$install_dir"
      printf '  export PATH="%s:$PATH"\n' "$install_dir"
      ;;
  esac

  if [ "$was_installed" -eq 1 ]; then
    printf '\nIf a background worker is running, restart it with:\n  poppet worker restart\n'
  else
    printf '\nRun "poppet setup" to get started.\n'
  fi
}

usage() {
  cat <<'EOF'
Install the Poppet CLI binary from GitHub Releases.

Usage:
  curl -fsSL https://poppet.bot/install.sh | sh
  curl -fsSL https://poppet.bot/install.sh | sh -s -- [options]

Options:
  -v, --version <version>  Install a specific release (e.g. v0.1.0 or 0.1.0)
  -d, --dir <path>         Install directory (default: ~/.local/bin)
  -h, --help               Show this help message

Environment variables:
  POPPET_VERSION           Same as --version
  POPPET_INSTALL_DIR       Same as --dir
EOF
}

die() {
  printf 'error: %s\n' "$1" >&2
  exit 1
}

need_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    die "Required command not found: $1"
  fi
}

detect_target() {
  os=$(uname -s)
  arch=$(uname -m)

  case "$os" in
    Darwin)
      if [ "$arch" = "x86_64" ]; then
        if [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || true)" = "1" ]; then
          arch="arm64"
        fi
      fi
      case "$arch" in
        arm64|aarch64) printf '%s\n' "darwin-arm64" ;;
        *) die "Unsupported macOS architecture: $arch (only Apple Silicon / arm64 is supported)" ;;
      esac
      ;;
    Linux)
      case "$arch" in
        x86_64|amd64) norm_arch="x64" ;;
        aarch64|arm64) norm_arch="arm64" ;;
        *) die "Unsupported Linux architecture: $arch" ;;
      esac

      libc=""
      ldd_out=$(ldd --version 2>&1 || true)
      case "$ldd_out" in
        *musl*) libc="musl" ;;
        *GNU*|*GLIBC*) libc="glibc" ;;
      esac

      if [ -z "$libc" ]; then
        libc="glibc"
        for loader in /lib/ld-musl-*.so.1 /usr/lib/ld-musl-*.so.1; do
          if [ -e "$loader" ]; then
            libc="musl"
            break
          fi
        done
      fi

      candidate="linux-${norm_arch}-${libc}"
      case "$candidate" in
        linux-x64-glibc|linux-arm64-glibc|linux-arm64-musl) printf '%s\n' "$candidate" ;;
        *) die "Unsupported Linux target: $candidate" ;;
      esac
      ;;
    *)
      die "Unsupported operating system: $os"
      ;;
  esac
}

resolve_tag() {
  base="$1"
  ver="$2"

  if [ -n "$ver" ]; then
    case "$ver" in
      v*) tag="$ver" ;;
      *) tag="v$ver" ;;
    esac
  else
    effective=$(curl -fsSLI -o /dev/null -w '%{url_effective}' "${base}/latest")
    tag="${effective##*/}"
  fi

  case "$tag" in
    v[0-9]*.[0-9]*.[0-9]*-*)
      base_ver="${tag%%-*}"
      pre_ver="${tag#*-}"
      case "$base_ver" in
        *[!v0-9.]*|*..*) die "Invalid release tag: $tag" ;;
      esac
      case "$pre_ver" in
        ""|*/*|*..*|*[!0-9A-Za-z.-]*) die "Invalid release tag: $tag" ;;
      esac
      ;;
    v[0-9]*.[0-9]*.[0-9]*)
      case "$tag" in
        */*|*..*|*[!v0-9.]*) die "Invalid release tag: $tag" ;;
      esac
      ;;
    *)
      die "Could not resolve a published release tag (got: $tag)"
      ;;
  esac

  printf '%s\n' "$tag"
}

sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  else
    die "Required command not found: sha256sum or shasum"
  fi
}

verify_checksum() {
  file_path="$1"
  sums_path="$2"
  archive_name="$3"

  expected=$(awk -v name="$archive_name" '
    $2 == name || $2 == "./" name || $2 == "*" name || $2 == "*./" name {
      print tolower($1)
      exit
    }
  ' "$sums_path")

  if [ -z "$expected" ]; then
    die "Checksum for $archive_name not found in SHA256SUMS"
  fi

  actual=$(sha256_file "$file_path" | tr '[:upper:]' '[:lower:]')
  if [ "$actual" != "$expected" ]; then
    die "Checksum mismatch for $archive_name (expected $expected, got $actual)"
  fi
}

main "$@"
