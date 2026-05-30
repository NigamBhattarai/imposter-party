#!/usr/bin/env sh
set -eu

if ! command -v eas >/dev/null 2>&1; then
  echo "EAS CLI is not installed. Install it with: npm install -g eas-cli"
  exit 1
fi

eas build -p android --profile apk
