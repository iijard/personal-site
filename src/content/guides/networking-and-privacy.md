---

title: Networking and Network Privacy
summary: How data crosses a network, how it is attacked and defended, and what VPNs, Tor, proxies, CDNs and SSH tunnels change about who can see what.
audience: Beginners who want solid networking basics, and anyone choosing a privacy tool.
step: 1
order: 1
updated: 2026-12-06
sources:

- title: "RFC 826: Address Resolution Protocol"
  url: https://www.rfc-editor.org/info/rfc826/
- title: "RFC 1035: Domain names"
  url: https://www.rfc-editor.org/info/rfc1035/
- title: "RFC 1918: Private address ranges"
  url: https://www.rfc-editor.org/info/rfc1918/
- title: "RFC 1928: SOCKS version 5"
  url: https://www.rfc-editor.org/info/rfc1928/
- title: "RFC 2131: DHCP"
  url: https://www.rfc-editor.org/info/rfc2131/
- title: "RFC 4033: DNS security introduction"
  url: https://www.rfc-editor.org/info/rfc4033/
- title: "RFC 4193: Unique local IPv6 addresses"
  url: https://www.rfc-editor.org/info/rfc4193/
- title: "RFC 4632: Classless inter-domain routing"
  url: https://www.rfc-editor.org/info/rfc4632/
- title: "RFC 5737: IPv4 addresses reserved for documentation"
  url: https://www.rfc-editor.org/info/rfc5737/
- title: "RFC 6598: Shared address space for carrier-grade NAT"
  url: https://www.rfc-editor.org/info/rfc6598/
- title: "RFC 7858: DNS over TLS"
  url: https://www.rfc-editor.org/info/rfc7858/
- title: "RFC 8446: TLS 1.3"
  url: https://www.rfc-editor.org/info/rfc8446/
- title: "RFC 8484: DNS over HTTPS"
  url: https://www.rfc-editor.org/info/rfc8484/
- title: "RFC 9000: QUIC"
  url: https://www.rfc-editor.org/info/rfc9000/
- title: "IANA: Service names and port numbers"
  url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml
- title: "Nmap reference guide"
  url: https://nmap.org/book/man.html
- title: "Wireshark documentation"
  url: https://www.wireshark.org/docs/
- title: "WireGuard"
  url: https://www.wireguard.com/
- title: "Tor Project support"
  url: https://support.torproject.org/
- title: "I2P documentation"
  url: https://i2p.net/en/docs/
- title: "OpenSSH release notes"
  url: https://www.openssh.com/releasenotes.html
- title: "OpenBSD manual: ssh"
  url: https://man.openbsd.org/ssh
- title: "OpenBSD manual: sshd_config"
  url: https://man.openbsd.org/sshd_config
- title: "MITRE ATT&CK T1046: Network Service Discovery"
  url: https://attack.mitre.org/techniques/T1046/
- title: "MITRE ATT&CK T1557.002: ARP Cache Poisoning"
  url: https://attack.mitre.org/techniques/T1557/002/
- title: "MITRE ATT&CK T1071.004: DNS as an application layer protocol"
  url: https://attack.mitre.org/techniques/T1071/004/
- title: "MITRE ATT&CK T1572: Protocol Tunneling"
  url: https://attack.mitre.org/techniques/T1572/
- title: "MITRE ATT&CK T1090.004: Domain Fronting"
  url: https://attack.mitre.org/techniques/T1090/004/

---

Addresses in the examples are private or documentation ranges, not real systems. Scan, capture and test only networks and systems you own or are authorised to test.

## How a network works

A network is devices sending data to each other over shared links, following agreed rules called **protocols**. The internet is many separate networks that exchange traffic using the TCP/IP family.

### Layers

Each layer talks to the same layer on the other machine and relies on the one below. The seven-layer OSI model gives the vocabulary; the four-layer TCP/IP model is closer to how things are built.

- **7 Application, 6 Presentation, 5 Session** (TCP/IP application layer): the service wanted, its encoding and encryption, and conversations. Examples: HTTP, DNS, SSH, SMTP, TLS.
- **4 Transport:** delivery between programs, using ports. TCP, UDP and QUIC.
- **3 Network** (TCP/IP internet layer): addressing and routing between networks. IP and ICMP.
- **2 Data link** (TCP/IP link layer): delivery on one local network. Ethernet, Wi-Fi, ARP.
- **1 Physical** (also link layer): signals on cable, fibre or radio.

A common memory aid, from the top, is "All People Seem To Need Data Processing".

### Encapsulation

Each layer wraps the data in its own header, like envelopes inside envelopes:

```
[ Ethernet header | IP header | TCP header | application data | Ethernet trailer ]
```

A switch reads the Ethernet header, a router reads down to the IP header, a stateful firewall reads the TCP header too, and the two ends read everything. A new frame is built at every hop, while the IP addresses normally stay the same end to end, apart from address translation.

### Loading a web page

1. **Name lookup.** The browser asks a DNS resolver for the address.
2. **Leaving your network.** The packet goes to the default gateway, your router, which usually translates your private address to a public one.
3. **Crossing the internet.** Routers pass it hop by hop.
4. **TCP handshake.** SYN, SYN-ACK, ACK. HTTP/3 uses QUIC over UDP instead and combines steps.
5. **TLS handshake.** The server proves who it is with a certificate and both sides agree on keys. TLS 1.3 needs one round trip before the first request. The server name you ask for is normally visible at the start; Encrypted Client Hello can hide it where supported.
6. **Request and response.** The browser asks for the page, which links to more files fetched the same way.
7. **Rendering.** Many of those files may come from a content delivery network.

Most of the topics below change one of these steps.

## Addresses and names

**IPv4** uses 32-bit addresses such as `192.168.1.20`. They ran short, so most networks use private ranges with address translation. **IPv6** uses 128-bit addresses such as `2001:db8::1`. Both usually run side by side.

- `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`: private IPv4 ranges.
- `127.0.0.0/8` and `::1`: loopback, the machine itself.
- `169.254.0.0/16` and `fe80::/10`: link-local, used only on the local link.
- `100.64.0.0/10`: shared space for carrier-grade NAT.
- `fc00::/7`: IPv6 unique local addresses.
- `2000::/3`: public IPv6 addresses.

### Subnets

CIDR notation gives an address and the number of leading bits that identify the network. In `192.168.1.0/24`, 24 bits name the network and 8 are left for hosts.

- `/8`: about 16.7 million addresses.
- `/16`: 65,536 addresses.
- `/24`: 256 addresses, 254 usable. A typical home network.
- `/30`: 4 addresses, 2 usable. A link between two routers.
- `/32`: one host.

Usable hosts are normally 2 to the power of (32 minus the prefix), minus the network and broadcast addresses. So `/26` gives 62.

### NAT, ports, DHCP and DNS

**Network address translation** lets many private devices share one public address. Unsolicited connections from outside have nowhere to go, but that is a side effect; a firewall does the real job.

A **port** (0 to 65535) identifies the program on a machine. Ports 0 to 1023 are well known, 1024 to 49151 registered, and higher ones are often used for temporary client connections.

**DHCP** gives a joining device its address, netmask, gateway and DNS server: Discover, Offer, Request, Acknowledge. A rogue DHCP server can hand out a hostile gateway, which is why managed switches offer DHCP snooping.

**DNS** turns names into addresses. Your device asks a recursive resolver, which asks the root servers, then the servers for the top-level domain, then the domain's own name server, and caches the answer. Useful record types:

- **A and AAAA:** IPv4 and IPv6 addresses.
- **CNAME:** an alias, common with content delivery networks.
- **MX:** mail servers.
- **TXT:** free text, including mail authentication records and ownership proofs.
- **NS:** the authoritative name servers.
- **PTR:** a name for an address.

Plain DNS is not encrypted. **DNS over HTTPS** and **DNS over TLS** hide your lookups from the local network, but not from the resolver. **DNSSEC** is different: it signs answers so they can be checked, and encrypts nothing.

### MAC addresses and ARP

On a local network devices use hardware (MAC) addresses. **ARP** asks which one owns an IP address. It has no authentication, so another device can lie. Many phones and computers use randomised MAC addresses on Wi-Fi to reduce tracking.

## Devices and protocols

- **Switch:** forwards frames by MAC address. Managed ones add VLANs and port protections.
- **Router:** forwards packets between networks. Default passwords and old firmware are common weaknesses.
- **Access point:** connects Wi-Fi devices. Use WPA3, or WPA2 with AES, and turn off WPS.
- **Firewall:** allows or blocks traffic by rules. Deny inbound by default and log what is blocked.
- **IDS and IPS:** detect or block suspicious patterns. They need tuning.
- **Load balancer or reverse proxy:** sits in front of servers, often where TLS ends.

A **VLAN** splits one physical network into separate logical ones, so a compromised smart television need not reach your files. Traffic between them passes a router or firewall where rules apply. A **stateful** firewall remembers outgoing connections and lets the replies in.

### Ports worth knowing

- **20, 21 FTP:** sends passwords in clear text. Use SFTP.
- **22 SSH:** constantly probed. Use keys.
- **23 Telnet:** clear text. Do not expose it.
- **25, 465, 587:** mail transfer and submission.
- **53 DNS:** spoofing, tunnelling and amplification concerns.
- **67, 68 DHCP:** rogue servers.
- **80 and 443:** web, without and with encryption.
- **123 NTP:** time. Can be abused for reflection if exposed.
- **143 and 993:** reading mail, the latter encrypted.
- **161 SNMP:** weak default community strings.
- **389 and 636:** directory services.
- **445 SMB:** Windows file sharing. Never expose it to the internet.
- **1433, 3306, 5432:** database servers. Keep them internal.
- **3389 RDP and 5900 VNC:** remote desktops. Put them behind a VPN with strong authentication.
- **51820 UDP:** the usual WireGuard port.

Moving a service to another port does not protect it. Close what you do not use, patch what you do and require strong authentication.

## Looking at your network

Windows PowerShell:

```
ipconfig /all
Get-NetIPConfiguration
Get-NetTCPConnection -State Established |
  Select-Object LocalPort, RemoteAddress, RemotePort, @{n='Process';e={(Get-Process -Id $_.OwningProcess).ProcessName}}
Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
Resolve-DnsName example.com -Type A
Test-NetConnection example.com -Port 443
tracert example.com
arp -a
route print
```

Linux:

```
ip addr
ip route
ip neigh
resolvectl status
ss -tulpn
ss -tnp state established
dig example.com A +short
dig -x 192.0.2.10
traceroute example.com
curl -I https://example.com
```

### Packet capture

Wireshark and `tcpdump` show what crosses an interface. Capture only where you are allowed to.

- One host: `ip.addr == 192.168.1.20` in Wireshark, `host 192.168.1.20` in tcpdump.
- One port: `tcp.port == 443`, or `port 443`.
- DNS: `dns`, or `port 53`.
- New TCP connections: `tcp.flags.syn == 1 && tcp.flags.ack == 0`.
- TLS client hellos, which show server names: `tls.handshake.type == 1`.

```
sudo tcpdump -i any -n port 53 -c 20
sudo tcpdump -i eth0 -w capture.pcap
```

Web content is usually encrypted, but DNS lookups and the server name in the TLS hello are often visible. That metadata is what an observer works with.

### Scanning

```
nmap -sn 192.168.1.0/24
nmap -sV 192.168.1.1
nmap -p 22,80,443 192.168.1.20
```

These find hosts, identify services and check chosen ports. Write down what you are allowed to scan first. Scanning other people's networks without permission can be a crime.

## Network security

### Common attacks and defences

- **Reconnaissance** (ATT&CK T1046): close unused services, filter and alert on scans.
- **ARP spoofing** (T1557.002): switch protections such as dynamic ARP inspection, segmentation and encrypted protocols.
- **DNS spoofing:** DNSSEC, trusted resolvers and HTTPS with certificate checks.
- **Interception on the path:** TLS everywhere, HSTS, and take certificate warnings seriously.
- **Fake access points:** do not join open networks automatically; use a VPN.
- **Denial of service:** rate limits, a content delivery network or scrubbing service, upstream filtering. SYN cookies help against SYN floods.
- **Session theft:** HTTPS, secure and HttpOnly cookies, short sessions.
- **VLAN hopping:** disable unused ports and automatic trunking.
- **DNS tunnelling** (T1071.004): watch query length and volume and restrict resolvers.
- **Lateral movement:** segmentation, no file sharing between workstations, multi-factor authentication.

### Signs worth a closer look

- Connections at a regular interval, which may be malware checking in.
- Many lookups of long, random-looking names.
- Large uploads at odd hours.
- A workstation talking to many others over file sharing or remote desktop.
- A new listening service.
- Rare destinations on port 443. Check reputation and certificate.

### A home network checklist

1. Change the router's admin password and the Wi-Fi password. Turn off WPS and remote administration.
2. Use WPA3, or WPA2 with AES.
3. Update router firmware.
4. Put visitors and smart devices on a separate network.
5. From outside your network, check what your own address exposes, and close what you did not mean to publish.
6. Use a resolver you trust, encrypted where your system supports it.
7. Occasionally list the devices on your network and compare with what you expect.

## VPNs

A VPN is an encrypted tunnel to a server. Sites see the server's address, and the local network sees only encrypted traffic to the server. It **moves trust**: the provider now sees what your internet provider used to. It is not an anonymity tool.

- **Remote access:** one device into a private network.
- **Site to site:** joining two networks.
- **Commercial privacy services:** hide traffic from the local network and change your apparent location.
- **Self-hosted:** remote access through a server you control. Your server's address then links back to you.

Protocols: **WireGuard** is small, fast and uses UDP with a fixed set of algorithms. **OpenVPN** is flexible and can use TCP 443. **IPsec with IKEv2** is built into many systems. Avoid PPTP.

Check for leaks: DNS or IPv6 traffic bypassing the tunnel, a missing kill switch, split tunnelling that leaves more exposed than you think, and browser features such as WebRTC revealing addresses. A VPN does not stop tracking by accounts, cookies or fingerprinting, or protect against phishing. A "no logs" promise is a claim you cannot check yourself.

A WireGuard client in outline:

```
[Interface]
PrivateKey = <generated on this device, never shared>
Address    = 10.8.0.2/32
DNS        = 10.8.0.1

[Peer]
PublicKey  = <the server's public key>
Endpoint   = vpn.example.com:51820
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25
```

`AllowedIPs` chooses what goes into the tunnel and which source addresses the peer may use. A narrower range makes a private-network-only tunnel. Keep private keys out of notes, screenshots and repositories.

## Tor

Tor sends traffic through three volunteer relays. The **entry** relay knows who you are but not where you are going. The **exit** relay knows the destination but not who you are. The middle one knows neither. Websites see the exit relay's address.

- **Use HTTPS.** At the exit, plain HTTP can be read and changed.
- **Use Tor Browser as it comes.** It makes users look alike; extra add-ons and settings make you stand out.
- **Do not log in to accounts that name you** and expect anonymity.
- **Do not open downloaded documents** in other programs while online, and keep the browser updated.
- **Onion services** (addresses ending `.onion`) stay inside Tor, with no exit relay, and hide the server's location.
- **Bridges** are unlisted relays for networks that block Tor, and pluggable transports disguise the connection. Which transports exist changes, so check the current settings.

Limits: someone who can watch both ends can match timing and volume; hostile exits can attack unencrypted traffic; mistakes and software bugs cause many failures; some sites block Tor; and your provider can usually see that you use Tor or a bridge. The Tor Project generally advises against adding a VPN unless you understand what it changes.

## I2P

I2P is an anonymity network mainly for services inside it, such as `.i2p` sites. Every participant routes for others.

- It builds short-lived **one-way tunnels**, so requests and replies take different paths.
- **Garlic routing** bundles several messages together.
- A **distributed network database** replaces a central directory.
- Its transports are NTCP2 over TCP and SSU2 over UDP.

Compared with Tor: Tor mainly reaches the ordinary web through exits and uses a small set of directory authorities; I2P focuses on internal services, is much smaller, and reaching the web through an outproxy is a weak point. Install it from the official project, verify the download, use a separate browser profile, and treat sites there like any unknown site.

## Proxies

A proxy sends traffic for you, so the destination sees its address. A proxy by itself does **not encrypt** anything.

- **HTTP proxy:** web traffic. For HTTPS it opens a tunnel and sees the host, not the content.
- **SOCKS5:** passes any TCP traffic, and can resolve names for you.
- **Forward proxy:** in front of users. **Reverse proxy:** in front of servers.
- **Transparent proxy:** imposed by the network.
- **Intercepting proxy:** Burp Suite or OWASP ZAP, for testing. Only on applications you may test, and remove its certificate from your browser afterwards.

```
curl -x http://proxy.example:3128 https://example.com
curl --socks5-hostname 127.0.0.1:1080 https://example.com
curl --socks5-hostname 127.0.0.1:9050 https://example.com
```

Using `--socks5-hostname` (or `socks5h://`) lets the proxy do the name lookup, so it does not leak to your normal resolver. By default the Tor daemon listens on port 9050 and Tor Browser on 9150. Free public proxies may read or change your traffic. Do not log in through them.

## Content delivery networks

A content delivery network keeps copies of a site close to visitors. Many act as a reverse proxy for the whole site: DNS points at the network, which ends the visitor's TLS connection and talks to the origin server. That brings speed, protection against floods and filtering features, but **the network can read the traffic** at its edge, and one provider's outage can affect many sites.

An address belonging to such a network tells you which network, not who owns the site or where the server is. Old DNS records, mail headers or forgotten subdomains sometimes reveal the origin.

```
Resolve-DnsName example.com -Type CNAME
curl -sI https://example.com | head -20
whois 203.0.113.10
```

**Domain fronting** (ATT&CK T1090.004) shows one name to the network while asking for another inside the encrypted connection. Major providers have restricted it, so do not rely on it.

## SSH tunnels

SSH can carry other connections inside its encrypted channel.

- **Local (`-L`):** a port on your machine reaches a service seen from the server.
- **Remote (`-R`):** a port on the server leads back to your machine.
- **Dynamic (`-D`):** a local SOCKS5 proxy whose traffic leaves from the server.
- **Jump (`-J`):** pass through one host to reach another.

```
ssh -N -L 8080:10.0.0.5:80 user@jump.example
ssh -N -R 9000:localhost:3000 user@server.example
ssh -N -D 1080 user@server.example
ssh -J bastion.example user@10.0.0.5
```

A remote forward listens only on the server's loopback by default; `GatewayPorts` controls that. In `~/.ssh/config`:

```
Host lab
    HostName 10.0.0.5
    User user
    ProxyJump bastion.example
    IdentityFile ~/.ssh/id_ed25519
    LocalForward 8080 localhost:80
```

`-N` forwards without running a command, `-f` goes to the background, `-C` compresses and `-v` shows what is happening.

**Defenders:** tunnels slip past filters that check only the outer connection, and attackers use them to move around and to take data out (ATT&CK T1572). Restrict `AllowTcpForwarding`, `GatewayPorts` and `DisableForwarding` on servers, use keys rather than passwords, limit who can log in and watch for unusual long sessions. OpenSSH 10.0 (April 2025) made a hybrid post-quantum key exchange the default and removed DSA support, so keep clients and servers current.

## Obfuscation

Encryption hides what is inside a message. Obfuscation tries to hide what kind of traffic it is. Some people use it to get around censorship; attackers use the same ideas to make malware look ordinary.

Common ideas include pluggable transports, blending into HTTPS on port 443, tunnelling inside DNS or other protocols, padding and timing changes, encrypted DNS and Encrypted Client Hello, and encoding or packing files.

Defenders still look at behaviour such as regular timing and unusual uploads, at TLS fingerprints such as JA3 and JA4, at DNS patterns, at new or odd certificates and domains, and at the process on the computer that made the connection. Hiding what traffic looks like does not hide who it leads back to. Bypassing a school, workplace or national filter may break policy or law.

## Who can see what

This assumes the site uses HTTPS unless stated.

- **Direct, HTTPS:** your provider can see which sites, when and how much, usually not the content. The site sees your address.
- **Direct, plain HTTP:** everyone on the path can see and change the content.
- **VPN:** your provider sees a VPN connection; the VPN company sees your destinations; the site sees the VPN's address.
- **HTTP or SOCKS proxy:** the proxy sees destinations and, without other encryption, content. The local network can read unencrypted traffic to the proxy.
- **Tor Browser:** your provider sees Tor or a bridge; no single relay knows both ends; the site sees the exit.
- **I2P:** your provider sees encrypted traffic to other routers; each hop sees its neighbours.
- **SSH dynamic tunnel:** your provider sees SSH to your server; the server's operator sees destinations.
- **Site behind a content delivery network:** the network sees the plain traffic.

Choose by goal: on public Wi-Fi, a VPN you trust or one to your own server. To hide your address from a site, Tor Browser. To reach your own machines, WireGuard or SSH, with nothing else exposed. To reach one internal service briefly, a local SSH forward.

Decide who you are hiding from before choosing a tool, keep anonymous and named identities apart and keep everything updated.
