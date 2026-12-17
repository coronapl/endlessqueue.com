---
title: Hashing a low entropy value doesn't protect it
tags: ["hashing", "cryptography"]
pubDate: 2026-11-04
type: til
---

SHA-256 is not suitable for hashing a low entropy value. This is especially
relevant for something like a 6 digit OTP which has less than 20 bits of
entropy. A simple script can easily compute 1,000,000 SHA-256 hashes in a
fraction of a second to find the matching hash:

```python
import hashlib
import time

secret_otp = "482915"
target = hashlib.sha256(secret_otp.encode()).hexdigest()
print(f"Target hash: {target}")

start = time.perf_counter()
found = None
for i in range(1_000_000):
    candidate = f"{i:06d}"
    if hashlib.sha256(candidate.encode()).hexdigest() == target:
        found = candidate
        break
elapsed = time.perf_counter() - start

print(f"Found OTP: {found}")
print(f"Time: {elapsed:.3f} s")

# Worst case: the full space, no early exit
start = time.perf_counter()
table = {hashlib.sha256(f"{i:06d}".encode()).hexdigest(): f"{i:06d}" for i in range(1_000_000)}
elapsed = time.perf_counter() - start
print(f"Full lookup table (1,000,000 entries) built in {elapsed:.3f} s")
```

```console
$ python3 sha256.py
Target hash: 48290cf691c41cbc99b2396d2e5313ccfba91987b384e6d8f08b951fa5045e83
Found OTP: 482915
Time: 0.186 s
Full lookup table (1,000,000 entries) built in 0.552 s
```

Computing the entire lookup table is inexpensive, and after that finding any
hash is instant. Even using a stronger hash function like SHA-512 will not make
a significant difference:

```console
$ python3 sha512.py
Target hash: b95793ebf89852c548809e8de994c641b67d50f8b8b12cd5ddf8e1fe198361c9d361502fe154f51c7eff7bcc0d19bd9c90adf1d63414e0f35ece1d9ec0f79eca
Found OTP: 482915
Time: 0.206 s
Full lookup table (1,000,000 entries) built in 0.617 s
```

The solution for this is to use an HMAC-SHA function. These functions also take
a key as an input to generate the hash. If the key is kept secret, it becomes
infeasible to compute the hash:

```console
$ echo -n "482915" | openssl dgst -sha256 -hmac "$(openssl rand -hex 32)"
SHA2-256(stdin)= 46e6e0ed58b2063ec161c8952cf310a341185527fc9bf2bb7a9a8783060376c9
```

In practice, the key is generated once and stored separately from the hashes.
