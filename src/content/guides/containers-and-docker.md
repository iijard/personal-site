---

title: Containers and Docker Field Guide
summary: What a container is, how Docker runs one, and how to build, store, update and secure a small stack of them.
audience: Anyone comfortable in a terminal who wants to run self-hosted software or practise with containers.
step: 3
order: 5
updated: 2026-12-06
sources:

- title: "Docker Docs: What is a container?"
  url: https://docs.docker.com/get-started/docker-overview/
- title: "Docker Docs: Building best practices"
  url: https://docs.docker.com/build/building/best-practices/
- title: "Docker Docs: Volumes"
  url: https://docs.docker.com/engine/storage/volumes/
- title: "Docker Docs: Port publishing"
  url: https://docs.docker.com/engine/network/port-publishing/
- title: "Docker Docs: Packet filtering and firewalls"
  url: https://docs.docker.com/engine/network/packet-filtering-firewalls/
- title: "Docker Docs: Host network driver"
  url: https://docs.docker.com/engine/network/drivers/host/
- title: "Docker Docs: Control startup order in Compose"
  url: https://docs.docker.com/compose/how-tos/startup-order/
- title: "Docker Docs: JSON file logging driver"
  url: https://docs.docker.com/engine/logging/drivers/json-file/
- title: "Docker Docs: Prune unused objects"
  url: https://docs.docker.com/engine/manage-resources/pruning/
- title: "Docker Docs: Linux post-installation steps"
  url: https://docs.docker.com/engine/install/linux-postinstall/
- title: "Docker Docs: Protect the Docker daemon socket"
  url: https://docs.docker.com/engine/security/protect-access/
- title: "Docker Docs: Rootless mode"
  url: https://docs.docker.com/engine/security/rootless/
- title: "Docker Docs: Multi-platform builds"
  url: https://docs.docker.com/build/building/multi-platform/
- title: "Docker Docs: Docker Desktop licence"
  url: https://docs.docker.com/subscription/desktop-license/
- title: "NIST SP 800-190: Application Container Security Guide"
  url: https://csrc.nist.gov/pubs/sp/800/190/final
- title: "OWASP Docker Security Cheat Sheet"
  url: https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
- title: "Linux manual: namespaces"
  url: https://man7.org/linux/man-pages/man7/namespaces.7.html
- title: "Linux manual: control groups"
  url: https://man7.org/linux/man-pages/man7/cgroups.7.html
- title: "Pi-hole Docker image"
  url: https://github.com/pi-hole/docker-pi-hole
- title: "Trivy"
  url: https://github.com/aquasecurity/trivy
- title: "Trivy security advisory: the March 2026 supply-chain compromise"
  url: https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
- title: "hadolint"
  url: https://github.com/hadolint/hadolint
- title: "OWASP Juice Shop"
  url: https://owasp.org/www-project-juice-shop/
- title: "Podman"
  url: https://podman.io/
- title: "Kubernetes: Overview"
  url: https://kubernetes.io/docs/concepts/overview/
- title: "K3s"
  url: https://docs.k3s.io/
- title: "Colima"
  url: https://github.com/abiosoft/colima
- title: "OrbStack licensing"
  url: https://docs.orbstack.dev/licensing

---

A program can run perfectly on one computer and fail on another because a library differs. A **container** packs the program with what it needs, so it behaves the same wherever containers run. **Docker** is a common tool for building and running them.

Practise on a machine where nothing matters, such as a throwaway virtual machine or a Linux environment inside Windows (WSL). Everything here is about Linux containers. A container shares the host's kernel, so Docker on Windows and macOS runs a small Linux virtual machine behind the scenes.

If you only learn ten commands: `docker run`, `docker ps`, `docker logs`, `docker exec`, `docker stop`, `docker rm`, `docker images`, `docker inspect`, `docker compose up -d` and `docker compose down`.

## What a container is

A **virtual machine** carries a whole operating system, kernel included, on virtual hardware. A **container** is an ordinary process on the host with a private view of the machine: its own process list, network, hostname and file system. There is no second kernel, so containers start quickly and images are usually much smaller than virtual machine disks. The price is that every container trusts the same host kernel.

Two Linux features do the work:

- **Namespaces** control what a process can see: other processes, network interfaces, the file system tree, the hostname and user numbers.
- **Control groups** (cgroups) control how much it can use. For example, `docker run --memory 256m` limits memory, and a process that goes over can be killed.

## Words that get mixed up

- **Image:** a read-only package of file system layers, a default command and some settings.
- **Container:** a running or stopped instance of an image, with a thin writable layer on top.
- **Tag:** a label on a version of an image, written `name:tag`, as in `nginx:1.27`.
- **Registry:** a server that stores and serves images, such as Docker Hub or GitHub's container registry.
- **Volume:** storage outside the container, so data survives when the container is deleted.
- **Dockerfile:** a text file describing how to build an image.
- **Compose file:** a text file describing how to run a set of containers.

An image is a stack of read-only layers. Containers made from the same image share them, and each adds only its own writable layer. Anything written there disappears when the container is removed. If you would be upset to lose it, put it in a volume or a bind mount.

## Running a container

Check that the install works:

```
docker version
docker run --rm hello-world
```

This line starts a web server:

```
docker run -d --name web -p 8080:80 --restart unless-stopped nginx:1.27
```

- `docker run` creates a container from an image and starts it.
- `-d` runs it in the background and prints its ID.
- `--name web` names it. Without a name, Docker invents one.
- `-p 8080:80` publishes a port, written host then container.
- `--restart unless-stopped` restarts it after a crash or reboot unless you stopped it.
- `nginx:1.27` is the image. A bare `nginx` means `nginx:latest`.

Docker downloads the image if needed, creates the writable layer and network, sets up the namespaces and limits, forwards the port and starts the image's default command. Then try:

```
curl -s http://localhost:8080 | head -n 5
docker logs web
```

## The life of a container

- `docker create` makes the container, with no running process.
- `docker start` runs it.
- `docker stop` asks the process to exit and forces it after a short wait (10 seconds by default). The container, its files and its logs remain.
- `docker start` again resumes with the same files.
- `docker rm` deletes the container and its writable layer. Images and volumes stay.
- `docker rmi` deletes an image.

## Everyday commands

```
docker ps -a                     # containers, including stopped ones
docker images                    # local images and sizes
docker logs -f --tail 50 web     # follow recent output
docker inspect web               # everything Docker knows, as JSON
docker stats                     # live CPU and memory use
docker port web                  # which ports are published
docker diff web                  # files changed in the writable layer
docker exec -it web sh           # a shell inside a running container
docker cp web:/etc/nginx/nginx.conf .
docker run --rm -it debian:12 bash    # a throwaway shell
```

Use `sh` inside containers, because small images often have nothing else. Many commands also have longer forms, such as `docker container ls`. Write Compose as `docker compose`, with a space.

## Building your own image

A Dockerfile is a list of steps. This one runs a small Python program:

```
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home app
USER app
CMD ["python", "app.py"]
```

- `FROM` starts from an existing image. A `-slim` tag is much smaller than the full one.
- `WORKDIR` sets the folder for the following steps.
- The list of dependencies is copied and installed before the rest of the code, so the slow step is reused until that list changes.
- `COPY . .` copies your code, which changes often.
- `useradd` and `USER` make the program run as an ordinary user, not root.
- `CMD` is the default command. The square-bracket form lets stop signals reach the program.

Docker reuses a layer when that step and everything before it are unchanged. Editing your code re-runs only the final steps. Changing the dependency list re-runs the install.

```
docker build -t myapp:0.1 .
docker run --rm myapp:0.1
docker history myapp:0.1
```

Add a `.dockerignore` file so junk and secrets never enter the build:

```
.git
__pycache__
.env
*.log
```

**Removing a file in a later step does not remove it from the earlier layer.** Never copy keys, passwords or `.env` files into an image. For larger programs, a multi-stage build compiles in one stage and copies only the result into a small final image.

## Compose: a whole stack in one file

Compose describes containers in one YAML file, so one command starts everything the same way every time, and the file doubles as documentation. Keep a folder for each stack with a `compose.yaml` and, for secrets, a `.env` file that only you can read and that is never committed to Git.

This example runs Pi-hole, a network-wide advert blocker, following the project's README, with the web port changed:

```
services:
  pihole:
    image: pihole/pihole:latest
    ports:
      - "53:53/tcp"
      - "53:53/udp"
      - "8081:80/tcp"
    environment:
      TZ: "Etc/UTC"
      FTLCONF_webserver_api_password: "${PIHOLE_PASSWORD}"
      FTLCONF_dns_listeningMode: "ALL"
    volumes:
      - ./etc-pihole:/etc/pihole
    cap_add:
      - NET_ADMIN
      - SYS_TIME
      - SYS_NICE
    restart: unless-stopped
```

- `services` lists the containers. The service name is also its hostname on the stack's network.
- `ports` publishes DNS over both protocols, and the web page on host port 8081.
- `${PIHOLE_PASSWORD}` is read from the `.env` file, so the password stays out of the YAML.
- `FTLCONF_dns_listeningMode` set to `ALL` is what the README recommends on Docker's default bridge network. It makes the resolver answer anything that reaches it, so never expose port 53 to the internet.
- `volumes` is a bind mount: the folder next to the file appears inside the container, so settings survive a rebuild.
- `cap_add` grants extra privileges. The README says `NET_ADMIN` is needed only for DHCP, `SYS_TIME` only for setting the host's clock and `SYS_NICE` is optional. Remove the ones you do not need.
- `latest` suits a first try. Pin a version for anything you rely on.

What Compose does:

- `docker compose up -d` creates and starts the stack. Run again, it recreates only the services whose settings or images changed.
- `docker compose pull` downloads newer images. Nothing restarts until the next `up -d`.
- `docker compose down` removes the containers and network. Volumes and mounted folders stay.
- `docker compose down -v` also deletes the named volumes. That loses data.
- `docker compose ps`, `logs`, `restart` and `exec` work on the stack's services.
- `docker compose config` prints the file after merging `.env`. Run it first when a file will not start.

### Two services that talk to each other

```
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: "${DB_PASSWORD}"
    volumes:
      - db-data:/var/lib/postgresql/data
    restart: unless-stopped

  web:
    image: adminer
    ports:
      - "127.0.0.1:8080:8080"
    depends_on:
      - db
    restart: unless-stopped

volumes:
  db-data:
```

- The database publishes no port, so only the stack can reach it, under the name `db`.
- The web page is published only on the host's own loopback address. Reach it from elsewhere through SSH, a VPN or a reverse proxy.
- `db-data` is a named volume, which survives `docker compose down`.
- `depends_on` controls start order, not readiness. Add a health check and `condition: service_healthy` when readiness matters.

## Storage

- **Named volume:** stored in Docker's own area. Good for databases and anything you do not edit by hand.
- **Bind mount:** a folder you choose. Good for configuration and large libraries. The user inside the container needs permission to use it.
- **tmpfs:** memory only, gone when the container stops. Good for scratch space.
- **Writable layer:** the default, deleted with the container. Keep nothing important there.

## Ports and networks

- `-p 8080:80` is reachable by every device that can reach the host.
- `-p 127.0.0.1:8080:80` is for the host itself. Docker releases older than 28.0.0 still allowed other machines on the same network segment to reach it.
- `-p 192.0.2.10:8080:80` listens on one interface only. The address here is a documentation example.
- `-p 53:53/udp` publishes UDP.

**Published ports bypass `ufw`.** Docker diverts that traffic before `ufw` rules apply, so denying a port there does not protect it. Publish to the loopback address or one interface, and keep Docker up to date.

Networks:

- **Default bridge:** private addresses with internet access, but containers cannot find each other by name.
- **User-defined bridge:** the same, with name resolution. Compose creates one for each stack. Use this most of the time.
- **host:** no network isolation, and `-p` is ignored. It works on Docker Engine for Linux, and in Docker Desktop 4.34 or later when switched on.
- **none:** no network, useful for processing untrusted files.
- **internal:** a bridge with no route to the internet.

A common mistake: inside a container, `localhost` means that container. Use the service name to reach another service. To reach the host, use `host.docker.internal` on Docker Desktop, or on Linux add `extra_hosts: ["host.docker.internal:host-gateway"]`.

## Looking after a stack

To update: read the release notes (databases often need a migration between major versions), back up the volumes, run `docker compose pull` and `up -d`, read the logs and then run `docker image prune`.

Pin versions. `latest` changes underneath you. A digest, `nginx@sha256:…`, names exactly one build. Update databases and other stateful software by hand.

To back up a named volume, stop the service and let a temporary container write an archive. Check the real volume name first, because Compose adds the stack's name:

```
docker volume ls
docker compose stop db
docker run --rm -v stacks_db-data:/data -v "$PWD":/backup debian:12 \
  tar czf /backup/db-data.tgz -C /data .
docker compose start db
```

For databases, a dump such as `pg_dump` is safer and moves between versions. Test a restore before you trust any backup.

Container logs can grow without limit. Cap them for each service:

```
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
```

Cleaning up:

- `docker system df` shows what is using space.
- `docker image prune` removes leftover image layers. `-a` removes every image no container uses.
- `docker container prune` removes all stopped containers.
- `docker volume prune` removes unused anonymous volumes. With `--all` it also removes unused named volumes, which can destroy data from a stack that is merely stopped and removed. Never run it as routine cleanup without looking first.

## When it will not work

- **Port already in use:** something else holds it. Find it with `sudo ss -tulpn` and change the host side.
- **Container exits at once or keeps restarting:** read `docker logs`, then explore with `docker run -it --entrypoint sh IMAGE`.
- **Permission denied on a mounted folder:** the folder's owner does not match the container's user.
- **Cannot reach the database on `localhost`:** use the service name.
- **Works on the host but not elsewhere:** the port is published only on loopback, or a firewall is in the way.
- **`exec format error` or no matching manifest:** the image was built for another processor type.
- **No space left:** check `docker system df`.
- **Data vanished after recreating:** it was in the writable layer. `docker diff` helps you find it.
- **A change did nothing:** run `docker compose up -d` so the container is recreated.

## Security

Isolation is only as good as the settings.

- **The `docker` group is effectively root.** Anyone who can control the daemon can mount the host's file system into a container. Treat membership like administrator rights.
- **So is the Docker socket.** Mounting `/var/run/docker.sock` into a container hands it control of the host.
- **Avoid `--privileged`.** Add only the single capability or device that is needed.
- **Avoid sharing the host's network or process list** unless you must.
- **Do not run as root inside.** Use `USER` in the Dockerfile or `user:` in Compose.
- **Keep passwords out of `environment:`** where you can, because `docker inspect` shows them. Prefer file-based secrets where the image supports them.
- **Choose images you can trace,** such as official or verified publisher images, with a pinned tag or digest.

Many services run with far less than the defaults. Add these one at a time and read the logs after each:

```
    user: "1000:1000"
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
```

### Scan images

Trivy reports known vulnerabilities in an image's packages. Saving the image to a file means the scanner does not need the Docker socket. Replace `VERSION` with a release you have checked:

```
docker save nginx:1.27 -o nginx.tar
docker run --rm -v "$PWD":/work aquasec/trivy:VERSION image --input /work/nginx.tar --severity HIGH,CRITICAL
```

Trivy itself suffered a supply-chain compromise in March 2026, so read its security advisories and pin what you run. A scanner finds known problems; it cannot tell you whether an author is trustworthy. hadolint checks Dockerfiles for common mistakes.

### Rootless mode and stronger walls

**Rootless Docker** runs the daemon and containers as an ordinary user, so an escape lands in an unprivileged account. Publishing ports below 1024 needs an extra system setting, and some features differ. Because containers share the kernel, keep the kernel updated. For more separation, run Docker inside a virtual machine.

## Where it runs

- **Linux servers:** Docker Engine and the Compose plugin from Docker's repository, or your distribution's packages, which may be older.
- **Raspberry Pi:** a 64-bit system and images built for `arm64`.
- **Windows:** Docker Desktop with WSL 2, Docker Engine inside a WSL distribution, or Podman.
- **macOS:** Docker Desktop, Colima or OrbStack.

**Licensing:** Docker Engine is open source. Docker Desktop is not. It is free for personal use, education, non-commercial open source and businesses with fewer than 250 employees and under $10 million in annual revenue. Others, including government bodies, need a paid subscription. Check OrbStack's terms before using it for work.

Processor types matter. `uname -m` prints `x86_64` for `linux/amd64`, and `aarch64` or `arm64` for `linux/arm64`. Most official images include both. Forcing the other type with `--platform` relies on emulation and is slow.

## Docker, Podman and Kubernetes

- **Docker Engine** uses a background daemon that runs as root by default. Most self-hosted projects document it.
- **Podman** has no daemon, offers a very similar command line and is designed to run rootless.
- **Kubernetes** schedules containers across many machines. One home server does not need it. K3s is a lighter way to learn.

For a first home server, Docker Engine with Compose, set up carefully, is the easiest to follow. Rootless Docker or Podman give a safer worst case in exchange for some adjustments.

## Security tools and practice targets

A container is a handy place for a tool you want to try, or a target to practise against.

```
docker run -it --rm kalilinux/kali-rolling
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

OWASP Juice Shop is deliberately vulnerable. Never make it reachable from your network. A small lab with a target that is not published at all:

```
docker network create lab
docker run -d --rm --name target --network lab bkimminich/juice-shop
docker run -it --rm --network lab kalilinux/kali-rolling
# inside the Kali container:
apt update && apt install -y nmap curl
nmap -sV -p 3000 target
curl -s http://target:3000 | head
```

Test only systems you own or have permission to test.

## Practice ladder

1. Run `hello-world` and read the whole message.
2. Start the `nginx` container, open it in a browser and find your request in the logs.
3. Open a shell inside it, look around, then copy a file out.
4. Remove it and start it again with a page you wrote, mounted read-only with `-v "$PWD/site:/usr/share/nginx/html:ro"`.
5. In a throwaway Debian container, install a package, exit and start again. The package is gone.
6. Write the Dockerfile above for a script of your own, build it, change a line and rebuild.
7. Turn step 4 into a Compose file, then use `up -d` and `down`.
8. Run the database and web page pair, and log in with the server name `db`.
9. Break things on purpose: a port in use, a folder with the wrong owner. Read each error.
10. Scan an image, change to a newer tag and scan again.
