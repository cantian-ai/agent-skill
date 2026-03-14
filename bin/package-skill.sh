#!/usr/bin/env bash

set -euo pipefail

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || $# -lt 1 ]]; then
  echo "Usage: bash bin/package-skill.sh <skill-name> [output-dir]"
  echo
  echo "Examples:"
  echo "  bash bin/package-skill.sh bazi-report"
  echo "  bash bin/package-skill.sh cantian-bazi ./tmp"
  exit 0
fi

skill_name="$1"
output_dir="${2:-tmp}"

repo_root="$(pwd)"
packages_dir="${repo_root}/packages"
skill_dir="${packages_dir}/${skill_name}"
zip_path="${repo_root}/${output_dir}/${skill_name}.zip"

if [[ ! -d "${packages_dir}" ]]; then
  echo "Error: packages directory not found: ${packages_dir}" >&2
  exit 1
fi

if [[ ! -d "${skill_dir}" ]]; then
  echo "Error: skill not found: packages/${skill_name}" >&2
  exit 1
fi

mkdir -p "${repo_root}/${output_dir}"
rm -f "${zip_path}"

(
  cd "${packages_dir}"
  zip -r "${zip_path}" "${skill_name}" \
    -x "*/node_modules/*" "*/.DS_Store" "*/.git/*" "*.tsbuildinfo"
)

echo
echo "Done: ${zip_path}"
