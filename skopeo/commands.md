# Skopeo Quick Commands

Use this section to inspect and copy container images between registries and
local image formats without pulling them into a container daemon.

## Registry Authentication

Log in to a registry and store credentials in a chosen auth file. Skopeo
prompts for the password; protect the auth file like a credential:
```bash
skopeo login --authfile <auth-file> --username <username> <registry>
```

Log out of a registry using the same auth file:
```bash
skopeo logout --authfile <auth-file> <registry>
```

## Inspecting Images

Display image metadata such as its digest, tags, and platform:
```bash
skopeo inspect docker://<registry>/<repository>:<tag>
```

Print only the image digest:
```bash
skopeo inspect --format '{{.Digest}}' docker://<registry>/<repository>:<tag>
```

Display the raw manifest as stored by the registry:
```bash
skopeo inspect --raw docker://<registry>/<repository>:<tag>
```

List tags available for a repository:
```bash
skopeo list-tags docker://<registry>/<repository>
```

## Copying Images

Copy an image between registries:
```bash
skopeo copy docker://<source-registry>/<source-repository>:<source-tag> docker://<destination-registry>/<destination-repository>:<destination-tag>
```

Copy all platform variants of a multi-architecture image:
```bash
skopeo copy --all docker://<source-registry>/<source-repository>:<source-tag> docker://<destination-registry>/<destination-repository>:<destination-tag>
```

Copy an image while using an explicit auth file for registry credentials:
```bash
skopeo copy --authfile <auth-file> docker://<source-registry>/<source-repository>:<source-tag> docker://<destination-registry>/<destination-repository>:<destination-tag>
```

## Local Image Formats

Save a registry image as an OCI archive:
```bash
skopeo copy docker://<registry>/<repository>:<tag> oci-archive:<archive-path>:<tag>
```

Copy an OCI archive to a registry:
```bash
skopeo copy oci-archive:<archive-path>:<tag> docker://<registry>/<repository>:<tag>
```

Copy a registry image into a directory-based image layout:
```bash
skopeo copy docker://<registry>/<repository>:<tag> dir:<directory-path>
```

Copy a Docker archive into a registry:
```bash
skopeo copy docker-archive:<archive-path>:<tag> docker://<registry>/<repository>:<tag>
```
