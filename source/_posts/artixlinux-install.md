---
title: Artix Linux 安装记录
date: 2026-12-05 21:10
tags: technology linux
---


前情提要: [Btrfs 崩溃修复尝试](btrfs-crashes.md)

格式化了磁盘，刚好可以重新想想选择什么操作系统，偶然发现了 [Artix Linux](https://artixlinux.org) —— 一款不基于 systemd 的 Arch Linux 下游发行版。刚好尝试一下，顺便加深自己对 init 进程的理解。

# init 进程

init 进程
: 是系统启动时创建的第一个进程
: 是一个守护进程，会一直运行到系统关闭
: 是其他所有进程的直接或间接祖先
: 会自动监护所有孤儿进程
: 它的进程标识符（PID）通常是 1
: 负责挂载和卸载文件系统，以及启动守护进程
: 有一个服务管理器提供对已启动进程的主动控制

> 摘自 [ArchLinuxCN Wiki](https://wiki.archlinuxcn.org/wiki/Init)

在 Linux 系统中，进程由进程创建，每个进程都拥有一个父进程，由此形成一个树状结构。而 init 进程则是所有进程的直接或间接的父进程，由内核启动，进程标识符（PID）为 1。它会挂载文件系统，启动所需的服务（例如 NTP 时间同步程序），并启动守护进程以监控进程，处理孤儿进程等等。更为详细的信息请参考 [ArchLinux Wiki](https://wiki.archlinuxcn.org/wiki/Init)

简而言之，init 进程是系统启动后的第一个进程，初始化操作系统，顺便启动一些开机自启动的服务。

## runit

我选择了一个非常简单的 [runit](https://smarden.org/runit/) 作为新的操作系统的 init 程序。

Runit 真的非常简单，一句话就能说清：它是一个可以启动并监控服务的 init 程序。

Runit 的服务文件夹通常为 `/etc/sv`，在 Artix Linux 上，它是 `/etc/runit/sv`，其中存放着 *服务*，每一个 *服务* 实际上就是一个文件夹，文件结构如下：

```
/etc/runit/sv/
└── <服务名>
    ├── run
    └── <其他可选文件>
```

其中，*run* 是一个脚本文件，其中包含启动服务的命令。文件夹下的其他可选文件参见 [runsv(8)](https://smarden.org/runit/runsv.8)。

不过一般我们不需要手动创建服务啦，在 Artix Linux 的官方软件镜像源中已经存在许多编写好的服务软件包可供直接下载，以 docker 举例：

```bash
$ pacman -Ss docker-runit
world/docker-runit 20220411-2 (runit-galaxy) [installed]
    Runit service script for docker
```

docker-runit 就是属于 docker 的 runit 服务。

从上面也可以看出，与 Arch Linux 不同，软件包不会自带服务文件（在 Arch Linux 上也就是 systemd-service），需要自己安装，所以针对需要由 runit 开机自启动的后台服务，记得检查一下是否存在相应的 runit 服务软件包。

## 服务管理

说完了服务文件，该谈谈服务管理了。runit 会自动监视它启动的服务，如果发现服务进程结束，则会在服务目录下寻找 *down* 文件，若不存在则会自动重启，反之则不会。

runit 的服务管理命令叫做 `sv`，常见用法如下：

- 启动服务：`sv start <服务>`（等待并汇报结果） or `sv up <服务>`（不汇报结果）
- 停止服务：`sv stop <服务>`（等待并汇报结果） or `sv down <服务>`（不汇报结果）
- 重启服务：`sv restart <服务>`
- 查看服务状态：`sv status <服务>`

其他用法参考 [sv(8)](https://smarden.org/runit/sv.8)。

---

以下内容与使用基本无关，不感兴趣可以跳过。

runit 对于服务的操控实际上是通过 \<服务目录\>/supervise/control 文件进行的。

由如下结果：

```bash
# stat -c%A supervise/control
prw-------
```

可以看出 supervise/control 实际上是一个 pipe 文件，具体参见 [ls(1p)](https://www.man7.org/linux/man-pages/man1/ls.1p.html)。

而 sv 实际上就是一个向服务对应的 pipe 文件发送控制字符的程序。

---

# 包管理

Artix Linux 采用和 Arch Linux 一样的包管理器 `pacman`，用法相同，只不过默认的官方软件源是 system、world 和 lib32，分别对应 Arch Linux 中的 core、extra 和 multilib，还有一个额外的 galaxy 软件源，详见 [ArtixLinux Wiki-Repositories](https://wiki.artixlinux.org/Main/Repositories)。

AUR 的使用与 Arch Linux 无异。

对于部分在 Artix Linux 的软件源中不存在的软件，可以通过启用 Arch Linux 源的方式安装。注意，这不受 Artix Linux 官方支持，需自己承担风险。

## Arch 源启用方法

参考 [ArtixLinux Wiki-Arch Repositories](https://wiki.artixlinux.org/Main/Repositories#Arch_repositories)

1. 安装 artix-archlinux-support 软件包：`sudo pacman -S artix-archlinux-support`
2. 启用软件源：编辑 `/etc/pacman.conf`，在文件尾部添加类似：

```
[extra]  # 或其他你需要的软件源
Include = /etc/pacman.d/mirrorlist-arch
```

的内容即可。
