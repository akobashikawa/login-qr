#!/usr/bin/env bash
set -euo pipefail
CN=${CN:-localhost}
DAYS=${DAYS:-3650}
OPENSSL=${OPENSSL:-openssl}
OUTDIR=${OUTDIR:-ssl}

if ! command -v "$OPENSSL" >/dev/null 2>&1; then
  echo "openssl no encontrado en PATH" >&2
  exit 1
fi

mkdir -p "$OUTDIR"

cat > openssl.cnf <<EOF
[req]
default_bits       = 2048
distinguished_name = req_distinguished_name
x509_extensions    = v3_req
prompt             = no

[req_distinguished_name]
CN = ${CN}

[v3_req]
subjectAltName = @alt_names

[alt_names]
DNS.1 = ${CN}
DNS.2 = localhost
IP.1 = 127.0.0.1
EOF

$OPENSSL req -x509 -newkey rsa:2048 -nodes -keyout "$OUTDIR/key.pem" -out "$OUTDIR/cert.pem" -days "$DAYS" -config openssl.cnf
rm -f openssl.cnf

echo "Generados $OUTDIR/key.pem y $OUTDIR/cert.pem para ${CN}"
