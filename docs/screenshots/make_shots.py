"""Render layout illustrations for the README.

These are renders of the plugin's tabs, drawn from the same structure, spacing and
colour tokens as client.js. They are illustrations, not screenshots of a live session.

    python make_shots.py
"""

from PIL import Image, ImageDraw, ImageFont
import os

S = 2
W = 2200

BG = "#FFFFFF"
RAIL_BG = "#F7F8FA"
CARD_BG = "#FCFCFD"
BORDER = "#E7E9ED"
SOFT = "#F1F2F5"
TEXT = "#1F2328"
MUTED = "#6B7280"
FAINT = "#9AA1AA"
BRAND = "#3B6EF5"
SUCCESS = "#1F9D63"
SUCCESS_BG = "#E7F5ED"
WARN = "#B9770E"
WARN_BG = "#FBF1E2"
IDLE_BG = "#F0F1F3"
IDLE_FG = "#5B6470"
ERROR = "#C62828"
DARK_TEXT = "#D7DBE3"
DARK_MUTED = "#8C97A8"

FONTS = {
    ("sans", False): "C:/Windows/Fonts/msyh.ttc",
    ("sans", True): "C:/Windows/Fonts/msyhbd.ttc",
    ("mono", False): "C:/Windows/Fonts/consola.ttf",
    ("mono", True): "C:/Windows/Fonts/consolab.ttf",
}
_cache = {}


def font(size, bold=False, mono=False):
    key = (size, bold, mono)
    if key not in _cache:
        _cache[key] = ImageFont.truetype(FONTS[("mono" if mono else "sans", bold)], int(size * S))
    return _cache[key]


def has_cjk(text):
    return any("\u4e00" <= ch <= "\u9fff" for ch in str(text))


class Canvas:
    def __init__(self, height, width=None):
        self.w = width or W
        self.size = (self.w, height)
        self.img = Image.new("RGB", (self.w * S, height * S), BG)
        self.d = ImageDraw.Draw(self.img)

    def rect(self, box, fill=None, outline=None, width=1, radius=0):
        x1, y1, x2, y2 = [v * S for v in box]
        if radius:
            self.d.rounded_rectangle([x1, y1, x2, y2], radius=radius * S, fill=fill, outline=outline, width=int(width * S))
        else:
            self.d.rectangle([x1, y1, x2, y2], fill=fill, outline=outline, width=int(width * S))

    def text(self, xy, s, size=13, color=TEXT, bold=False, mono=False, anchor="la"):
        self.d.text((xy[0] * S, xy[1] * S), s, font=font(size, bold, mono), fill=color, anchor=anchor)

    def width(self, s, size=13, bold=False, mono=False):
        return self.d.textlength(s, font=font(size, bold, mono)) / S

    def line(self, points, fill=BORDER, width=1):
        self.d.line([(x * S, y * S) for x, y in points], fill=fill, width=int(width * S))

    def pill(self, xy, label, fg, bg, size=11, height=22, padx=9, bold=True):
        x, y = xy
        w = self.width(label, size, bold) + padx * 2
        self.rect([x, y, x + w, y + height], fill=bg, radius=height / 2)
        self.text((x + padx, y + height / 2), label, size, fg, bold, anchor="lm")
        return w

    def bar(self, box, pct, color=SUCCESS, height=6):
        x1, y1, x2, _ = box
        self.rect([x1, y1, x2, y1 + height], fill=SOFT, radius=height / 2)
        if pct > 0:
            filled = max(height, (x2 - x1) * min(100, pct) / 100)
            self.rect([x1, y1, x1 + filled, y1 + height], fill=color, radius=height / 2)

    def card(self, box, title=None, right=None):
        x1, y1, x2, y2 = box
        self.rect(box, fill=CARD_BG, outline=BORDER, radius=12)
        if title:
            self.rect([x1 + 16, y1 + 17, x1 + 24, y1 + 25], fill="#D8DBE0", radius=2)
            self.text((x1 + 32, y1 + 21), title, 12.5, TEXT, bold=True, anchor="lm")
        if right:
            self.text((x2 - 16, y1 + 21), right, 11, MUTED, anchor="rm")
        return (x1 + 16, y1 + 40, x2 - 16, y2 - 12)

    def table(self, box, headers, rows, widths, aligns=None, row_h=36, head_h=30, size=11.5, first_style="text"):
        x1, y1, x2, y2 = box
        aligns = aligns or ["l"] * len(headers)
        self.rect([x1, y1, x2, y1 + head_h], fill="#FAFAFB", radius=8)
        x = x1 + 12
        for i, head in enumerate(headers):
            anchor = "lm" if aligns[i] == "l" else "rm"
            hx = x if aligns[i] == "l" else x + widths[i] - 24
            self.text((hx, y1 + head_h / 2), head, 11, MUTED, bold=True, anchor=anchor)
            x += widths[i]
        y = y1 + head_h
        for index, row in enumerate(rows):
            x = x1 + 12
            for i, cell in enumerate(row):
                self.cell(cell, x, y, widths[i], row_h, aligns[i], size, first_style if i == 0 else None)
                x += widths[i]
            y += row_h
            if index < len(rows) - 1:
                self.line([(x1, y), (x2, y)], "#F2F3F5")
        return y

    def cell(self, cell, x, y, width, row_h, align, size, first_style):
        if isinstance(cell, dict):
            kind = cell.get("kind")
            if kind == "pill":
                self.pill((x, y + (row_h - 22) / 2), cell["label"], cell["fg"], cell["bg"], 10.5)
            elif kind == "metric":
                self.text((x, y + row_h / 2 - 10), cell["label"], 11, TEXT, mono=True)
                self.bar((x, y + row_h - 13, x + width - 26, y + row_h - 7), cell["pct"], cell.get("color", SUCCESS))
            elif kind == "muted":
                self.text((x, y + row_h / 2), cell["label"], size, FAINT, anchor="lm")
            return
        if first_style == "link":
            self.text((x, y + row_h / 2), str(cell), size, BRAND, anchor="lm")
        elif first_style == "strong":
            self.text((x, y + row_h / 2), str(cell), size, TEXT, bold=True, anchor="lm")
        elif align == "r":
            self.text((x + width - 24, y + row_h / 2), str(cell), size, MUTED, anchor="rm")
        else:
            self.text((x, y + row_h / 2), str(cell), size, TEXT if first_style else MUTED, anchor="lm")


def icon_up(c, x, y, color=MUTED):
    c.line([(x + 7, y + 13), (x + 7, y + 3)], color, 1.4)
    c.line([(x + 3, y + 7), (x + 7, y + 3)], color, 1.4)
    c.line([(x + 11, y + 7), (x + 7, y + 3)], color, 1.4)


def icon_home(c, x, y, color=MUTED):
    c.line([(x + 2, y + 7), (x + 7, y + 2), (x + 12, y + 7)], color, 1.4)
    c.line([(x + 3.5, y + 7), (x + 3.5, y + 13), (x + 10.5, y + 13), (x + 10.5, y + 7)], color, 1.4)


def icon_refresh(c, x, y, color=MUTED):
    c.d.arc([(x + 2) * S, (y + 2) * S, (x + 12) * S, (y + 12) * S], 60, 330, fill=color, width=int(1.4 * S))
    c.line([(x + 9, y + 1.5), (x + 12, y + 5.5)], color, 1.4)
    c.line([(x + 12, y + 5.5), (x + 8, y + 6.5)], color, 1.4)


def files_column(c, x, w, h, term_h):
    c.rect([x, 0, x + w, h], fill=BG)
    # toolbar
    bx = x + 10
    for icon in (icon_up, icon_home, icon_refresh):
        c.rect([bx, 10, bx + 26, 34], fill="#FFFFFF", outline=BORDER, radius=8)
        icon(c, bx + 6, 15)
        bx += 30
    c.rect([x + w - 62, 10, x + w - 36, 34], fill="#FFFFFF", outline=BORDER, radius=8)
    icon_edit(c, x + w - 55, 15)
    c.rect([x + w - 32, 10, x + w - 8, 34], fill="#111827", radius=8)
    icon_up(c, x + w - 27, 15, "#FFFFFF")

    # breadcrumb
    cx = x + 12
    for index, label in enumerate(("/", "home", "guozhi")):
        if index > 0:
            c.text((cx + 1, 46), "/", 10.5, FAINT)
            cx += 8
        wl = c.width(label, 10.5, bold=index == 2) + 8
        c.text((cx + 4, 46), label, 10.5, TEXT if index == 2 else MUTED, bold=index == 2)
        cx += wl

    # filter
    c.rect([x + 10, 66, x + w - 10, 90], fill="#FFFFFF", outline=BORDER, radius=8)
    c.text((x + 20, 78), "搜索当前目录", 10, FAINT, anchor="lm")

    # list
    list_top = 100
    list_bottom = h - term_h - 10
    entries = [
        ("dir", "deploy-staging", "—"),
        ("dir", "logs", "—"),
        ("dir", ".ssh", "—"),
        ("dir", "gzclaw-backups", "—"),
        ("file", "rollback-image-tags.txt", "14.7 KB"),
        ("file", "start_kyc_server_all.sh", "1.1 KB"),
        ("file", "delcheck.py", "18.3 KB"),
        ("file", "metrics-images.tar", "153 MB"),
        ("file", "files_backup.sql", "73.2 KB"),
    ]
    c.rect([x + 10, list_top, x + w - 10, list_bottom], fill=CARD_BG, outline=BORDER, radius=10)
    ry = list_top + 6
    for kind, name, size in entries:
        if ry + 30 > list_bottom:
            break
        if kind == "dir":
            c.line([(x + 20, ry + 18), (x + 20, ry + 12), (x + 24, ry + 12), (x + 25.5, ry + 14), (x + 29, ry + 14)], BORDER, 1.3)
        else:
            c.rect([x + 21, ry + 12, x + 28, ry + 20], outline=MUTED, radius=1.5, width=1.1)
        c.text((x + 34, ry + 16), name, 11, BRAND, anchor="lm")
        c.text((x + w - 74, ry + 16), size, 10, FAINT, mono=True, anchor="ra")
        if kind == "file":
            icon_download(c, x + w - 62, ry + 9)
        icon_edit(c, x + w - 46, ry + 10)
        icon_trash(c, x + w - 32, ry + 10)
        ry += 30
        c.line([(x + 14, ry), (x + w - 14, ry)], "#F4F5F7")

    # terminal
    ty = h - term_h
    c.line([(x, ty - 4), (x + w, ty - 4)], BORDER)
    c.rect([x, ty, x + w, h], fill="#0F1115")
    c.rect([x + 9, ty + 9, x + 15, ty + 15], fill="#3ECF8E", radius=4)
    c.text((x + 21, ty + 12), "终端 · guozhi@192.168.100.33", 10, "#93A0B4", anchor="lm")
    c.text((x + w - 12, ty + 12), "⟳  ✕", 10, "#93A0B4", anchor="rm")
    lines = [
        ("guozhi@prod-33:~$ ls -al deploy-staging", "#D7DBE3"),
        ("total 48", "#9AA4B2"),
        ("drwxrwxr-x  6 guozhi guozhi 4096 Nov 28 09:14 .", "#9AA4B2"),
        ("-rwxr-xr-x  1 guozhi guozhi 1128 Oct 30 08:52 start.sh", "#9AA4B2"),
        ("guozhi@prod-33:~$ docker ps --format '{{.Names}}' | wc -l", "#D7DBE3"),
        ("63", "#9AA4B2"),
        ("guozhi@prod-33:~$ ", "#D7DBE3"),
    ]
    ly = ty + 32
    for text, color in lines:
        c.text((x + 10, ly), text, 9.5, color, mono=True)
        ly += 15
    c.text((x + 10, h - 15), "点击终端后直接输入 · Ctrl+C / Tab / 方向键 / 粘贴", 8.5, "#6F7B8D")


def chrome(c, active_tab, agent=True, server="192.168.100.33", host="guozhi@192.168.100.33:22", files=True):
    """Draws agent column, rail, files column and main head; returns the body rect."""
    h = c.size[1]
    if agent:
        agent_panel(c, 0, 340, h)

    rail_x = 340 if agent else 0
    c.rect([rail_x, 0, rail_x + 248, h], fill=RAIL_BG)
    c.line([(rail_x + 248, 0), (rail_x + 248, h)], BORDER)
    c.text((rail_x + 18, 26), "服务器", 13.5, TEXT, bold=True)
    c.text((rail_x + 18, 48), "2 台服务器", 11, FAINT)
    c.rect([rail_x + 186, 20, rail_x + 214, 48], fill="#FFFFFF", outline=BORDER, radius=8)
    c.text((rail_x + 200, 34), "+", 15, MUTED, anchor="mm")
    c.rect([rail_x + 218, 20, rail_x + 240, 48], fill="#FFFFFF", outline=BORDER, radius=8)
    c.text((rail_x + 229, 34), "‹", 15, MUTED, anchor="mm")

    for i, (name, meta, online) in enumerate([
        ("192.168.100.33", "guozhi@192.168.100.33:22 · 在线", True),
        ("192.168.100.32", "guozhi@192.168.100.32:22", False),
    ]):
        bx = rail_x + 10
        by = 84 + i * 76
        if i == 0:
            c.rect([bx, by, bx + 228, by + 66], fill="#FFFFFF", outline=BORDER, radius=10)
        c.rect([bx + 14, by + 24, bx + 22, by + 32], fill=SUCCESS if online else "#C9CED6", radius=5)
        c.text((bx + 30, by + 18), name, 12.5, TEXT, bold=True)
        c.text((bx + 30, by + 38), meta, 10.5, FAINT)

    c.rect([rail_x + 12, h - 66, rail_x + 236, h - 24], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((rail_x + 124, h - 45), "添加服务器", 12, MUTED, anchor="mm")

    main_x = rail_x + 248
    if files:
        files_w = 388
        c.line([(main_x, 0), (main_x, h)], BORDER)
        term_h = min(300, int(h * 0.42))
        files_column(c, main_x + 1, files_w - 1, h, term_h)
        main_x += files_w
        c.line([(main_x, 0), (main_x, h)], BORDER)

    x0 = main_x + 26
    c.text((x0, 34), server, 19, TEXT, bold=True, anchor="lm")
    c.pill((x0 + c.width(server, 19, bold=True) + 12, 24), "在线", SUCCESS, SUCCESS_BG, 11, 21)
    c.text((x0, 62), host, 11, FAINT)
    c.rect([W - 118, 26, W - 26, 58], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((W - 72, 42), "刷新", 12, MUTED, anchor="mm")

    tabs = ["概览", "Kubernetes", "Docker", "服务", "QPS", "错误日志"]
    tx = x0
    for tab in tabs:
        active = tab == active_tab
        w = c.width(tab, 12.5, bold=active)
        c.text((tx, 98), tab, 12.5, TEXT if active else MUTED, bold=active, anchor="lm")
        if active:
            c.rect([tx - 2, 113, tx + w + 2, 115.5], fill=TEXT, radius=1)
        tx += w + 30
    c.line([(x0 - 26, 116), (W, 116)], BORDER)
    return (x0, 136, W - 26, h - 40)


def agent_panel(c, x, w, h):
    c.rect([x, 0, x + w, h], fill="#FBFBFC")
    c.line([(x + w, 0), (x + w, h)], BORDER)
    c.text((x + 18, 24), "DSH AGENT", 9.5, FAINT, bold=True)
    c.text((x + 18, 42), "192.168.100.33 · 服务器巡检", 12.5, TEXT, bold=True)
    c.text((x + 18, 66), "会话绑定到当前服务器；切换服务器会切换会话", 10, FAINT)

    cy = 96
    c.rect([x + w - 30, cy - 8, x + w - 14, cy + 8], fill=None)
    # user bubble
    line = "看下这台服务器上有没有部署 OpenRAG"
    bw = min(w - 80, c.width(line, 11.5) + 24)
    bx2 = x + w - 16
    c.rect([bx2 - bw, cy, bx2, cy + 40], fill="#EEF2FF", outline="#DDE3FA", radius=11)
    c.text((bx2 - bw + 12, cy + 20), line, 11.5, TEXT, anchor="lm")
    cy += 56

    # tool block
    c.rect([x + 16, cy, x + w - 16, cy + 56], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((x + 28, cy + 18), "思考与工具调用", 10.5, MUTED, bold=True)
    c.pill((x + w - 56, cy + 10), "29", IDLE_FG, IDLE_BG, 9.5, 18, padx=7)
    c.text((x + 28, cy + 38), "server_console · docker", 9.5, FAINT, mono=True)
    cy += 70

    text = "结论：未发现 OpenRAG 部署。只有 milvus、minio 和 mysql 在跑，属于 RAG 基础设施底座。"
    for i, line in enumerate(wrap(c, text, 11.5, w - 44)):
        c.text((x + 18, cy + i * 20), line, 11.5, TEXT)
    cy += 20 * len(wrap(c, text, 11.5, w - 44)) + 18

    line2 = "看下 docker 里有没有叫 OpenRag 的容器"
    bw2 = min(w - 80, c.width(line2, 11.5) + 24)
    c.rect([bx2 - bw2, cy, bx2, cy + 40], fill="#EEF2FF", outline="#DDE3FA", radius=11)
    c.text((bx2 - bw2 + 12, cy + 20), line2, 11.5, TEXT, anchor="lm")

    # question card + composer pinned to the bottom
    card_top = h - 300
    c.rect([x + 12, card_top, x + w - 12, card_top + 132], fill="#FFFFFF", outline="#DDE3FA", radius=10)
    c.text((x + 24, card_top + 18), "需要你的选择", 10.5, BRAND, bold=True)
    c.text((x + 24, card_top + 40), "没有 openrag 命名的容器，要继续查镜像吗？", 10.5, TEXT)
    c.pill((x + 24, card_top + 62), "查镜像列表", IDLE_FG, IDLE_BG, 10, 24, padx=10, bold=False)
    c.pill((x + 116, card_top + 62), "先不用", IDLE_FG, IDLE_BG, 10, 24, padx=10, bold=False)
    c.rect([x + w - 84, card_top + 92, x + w - 24, card_top + 118], fill="#111827", radius=8)
    c.text((x + w - 54, card_top + 105), "提交", 10, "#FFFFFF", bold=True, anchor="mm")

    c.rect([x + 12, h - 150, x + w - 12, h - 24], fill="#FFFFFF", outline=BORDER, radius=12)
    c.text((x + 28, h - 126), "询问这台服务器，Enter 发送", 10.5, FAINT)
    c.text((x + 28, h - 96), "+", 14, MUTED, anchor="lm")
    c.rect([x + 50, h - 106, x + 136, h - 76], fill=IDLE_BG, radius=8)
    c.text((x + 93, h - 91), "工作区内修改", 9.5, IDLE_FG, anchor="mm")
    c.rect([x + w - 56, h - 66, x + w - 24, h - 34], fill="#111827", radius=10)


def wrap(c, text, size, max_width):
    lines, cur = [], ""
    for ch in text:
        if c.width(cur + ch, size) > max_width:
            lines.append(cur)
            cur = ch
        else:
            cur += ch
    if cur:
        lines.append(cur)
    return lines


def hero(c, body, title, subtitle, right=None):
    x1, y1, x2, _ = body
    c.text((x1, y1 + 10), title, 15, TEXT, bold=True)
    c.text((x1, y1 + 34), subtitle, 11, FAINT)
    if right:
        w = c.width(right, 11) + 22
        c.pill((x2 - w, y1 + 4), right, SUCCESS, SUCCESS_BG, 11, 24)
    return y1 + 60


def statgrid(c, body, y, stats):
    x1, _, x2, _ = body
    gap = 12
    width = (x2 - x1 - gap * 3) / 4
    for i, (label, value) in enumerate(stats):
        bx = x1 + i * (width + gap)
        c.rect([bx, y, bx + width, y + 76], fill=CARD_BG, outline=BORDER, radius=12)
        c.text((bx + 14, y + 18), label, 10.5, MUTED)
        c.text((bx + 14, y + 42), value, 18, TEXT, bold=True)
    return y + 76


def caption(c, body, text):
    c.text((body[0], c.size[1] - 22), text, 10.5, FAINT)


def save(c, path):
    c.img.resize(c.size, Image.LANCZOS).save(path, optimize=True)


# ---------------------------------------------------------------- screens

def render_overview(path):
    c = Canvas(790)
    body = chrome(c, "概览")
    x1, y1, x2, _ = body
    gap = 12
    cw = (x2 - x1 - gap * 3) / 4
    cards = [
        ("CPU 使用率", "23.4%", 23, BRAND, "用户 15% · 系统 6%"),
        ("内存", "41.2%", 41, SUCCESS, "13.2 GB / 32 GB"),
        ("磁盘", "62.8%", 63, SUCCESS, "3 个挂载点"),
        ("网络", "2.6 MB/s", 32, SUCCESS, "↓ 2.1 MB/s ↑ 0.5 MB/s"),
    ]
    for i, (label, value, pct, color, meta) in enumerate(cards):
        bx = x1 + i * (cw + gap)
        c.rect([bx, y1, bx + cw, y1 + 104], fill=CARD_BG, outline=BORDER, radius=12)
        c.text((bx + 14, y1 + 16), label, 10.5, MUTED)
        c.text((bx + 14, y1 + 36), value, 21, TEXT, bold=True)
        c.bar((bx + 14, y1 + 70, bx + cw - 14, y1 + 76), pct, color)
        c.text((bx + 14, y1 + 84), meta, 10, FAINT)

    ty = y1 + 120
    chart = c.card([x1, ty, x2, ty + 250], "CPU 趋势", right="14:20:31 · 每 5 秒自动采样")
    points = [12, 18, 15, 26, 31, 24, 19, 22, 28, 35, 30, 23, 17, 21, 26, 24, 20, 18, 23, 29, 26, 22, 19, 24]
    px_, py_ = chart[0] + 30, chart[1] + 8
    pw = chart[2] - chart[0] - 40
    ph = 150
    for g in range(0, 101, 25):
        gy = py_ + ph - ph * g / 100
        c.line([(px_, gy), (px_ + pw, gy)], "#F3F4F6")
        c.text((px_ - 8, gy), f"{g}%", 9.5, FAINT, anchor="rm")
    pts = [(px_ + pw * i / (len(points) - 1), py_ + ph - ph * v / 100) for i, v in enumerate(points)]
    c.d.line([(a * S, b * S) for a, b in pts], fill=BRAND, width=int(2 * S), joint="curve")

    gy = ty + 266
    left_w = (x2 - x1) * 0.56
    proc = c.card([x1, gy, x1 + left_w, gy + 232], "高 CPU 进程", right="8 / 216")
    c.table(proc, ["PID", "进程", "CPU", "内存"], [
        ["3201763", "milvus", "3.9%", "2.1%"],
        ["683903", "minio", "2.4%", "1.2%"],
        ["2341881", "mysqld", "1.8%", "6.4%"],
        ["9912", "containerd", "0.9%", "0.6%"],
        ["44122", "node", "0.7%", "1.1%"],
    ], [90, 240, 80, 80], ["l", "l", "r", "r"], row_h=32, head_h=28)
    disk = c.card([x1 + left_w + 14, gy, x2, gy + 232], "磁盘", right="3 个挂载点")
    mounts = [("/", 63, "186 GB / 293 GB"), ("/data", 78, "1.2 TB / 1.6 TB"), ("/var/log", 31, "9 GB / 30 GB")]
    my = disk[1] + 4
    for name, pct, meta in mounts:
        c.text((disk[0], my), name, 11.5, TEXT, mono=True)
        c.text((disk[2], my), meta, 10.5, FAINT, anchor="ra")
        c.bar((disk[0], my + 22, disk[2], my + 28), pct, WARN if pct > 75 else SUCCESS)
        my += 52
    caption(c, body, "更新于 14:20:31 · CPU 每 5 秒采样一次，趋势保留最近 180 个点")
    save(c, path)


DOCKER_ROWS = [
    ["gzclaw-gateway-1", "gzclaw-backend:7b9257ae", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "96.08%", "pct": 96, "color": WARN}, {"kind": "metric", "label": "312 MB / 4.0 GB", "pct": 8},
     "↓ 4.0 KB ↑ 510 B", "2024/tcp, 8001/tcp", "查看日志"],
    ["gzclaw-channel-worker-1", "gzclaw-backend:7b9257ae", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "90.56%", "pct": 90, "color": WARN}, {"kind": "metric", "label": "299 MB / 4.0 GB", "pct": 7},
     "↓ 4.2 KB ↑ 126 B", "2024/tcp, 8001/tcp", "查看日志"],
    ["openrag-milvus-prod", "milvusdb/milvus:v2.4.17", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "3.74%", "pct": 4}, {"kind": "metric", "label": "1.29 GB / 31.3 GB", "pct": 4},
     "↓ 722 MB ↑ 1.94 MB", "127.0.0.1:19530", "查看日志"],
    ["openrag-milvus-minio-prod", "minio/minio:RELEASE.2023", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "2.66%", "pct": 3}, {"kind": "metric", "label": "184 MB / 31.3 GB", "pct": 1},
     "↓ 340 MB ↑ 547 MB", "127.0.0.1:9000", "查看日志"],
    ["gzclaw-user-sandbox-5d63", "d6b7eeebbbb4", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "3.95%", "pct": 4}, {"kind": "metric", "label": "140 MB / 2.0 GB", "pct": 7},
     "↓ 179 KB ↑ 9.9 KB", "0.0.0.0:18082→8080", "查看日志"],
    ["gzclaw-prometheus", "prom/prometheus:v3.1.0", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG},
     {"kind": "metric", "label": "2.90%", "pct": 3}, {"kind": "metric", "label": "222 MB / 31.3 GB", "pct": 1},
     "↓ 133 GB ↑ 4.74 GB", "9090/tcp", "查看日志"],
    ["gzclaw-bugfix-batch-1", "gzclaw-batch:2b1d", {"kind": "pill", "label": "已停止", "fg": IDLE_FG, "bg": IDLE_BG},
     {"kind": "metric", "label": "—", "pct": 0}, {"kind": "metric", "label": "—", "pct": 0},
     "—", "—", "查看日志"],
]


def docker_table(c, body, top, first_style="link"):
    x1, _, x2, _ = body
    base = [250, 250, 90, 130, 200, 150, 190, 90]
    avail = (x2 - x1) - 56
    scale = min(1.0, avail / sum(base))
    rows_h = 40 + 32 + 44 * len(DOCKER_ROWS) + 12
    box = c.card([x1, top, x2, top + rows_h], "容器", right=f"{len(DOCKER_ROWS)} / 92")
    c.table([box[0] - 14, box[1] + 2, box[2] + 14, box[3]], ["容器名", "镜像", "状态", "CPU", "内存", "网络 I/O", "端口", "操作"],
            DOCKER_ROWS, [w * scale for w in base], ["l"] * 8, row_h=44, head_h=32, first_style=first_style)
    return top + rows_h


def render_docker(path):
    c = Canvas(780)
    body = chrome(c, "Docker")
    x1, y1, x2, _ = body
    y = hero(c, body, "Docker 引擎", "v29.2.1 · Ubuntu 24.04.3 LTS · 存储驱动 overlayfs", "63/92 运行中")
    y = statgrid(c, body, y + 10, [("运行中", "63 / 92"), ("已停止", "29"), ("镜像", "87"), ("CPU 合计", "310.23%")])
    ty = y + 18
    c.pill((x1, ty), "运行中 63", SUCCESS, SUCCESS_BG)
    c.pill((x1 + 96, ty), "已停止 29", IDLE_FG, IDLE_BG)
    c.pill((x1 + 194, ty), "进程数 1427", IDLE_FG, IDLE_BG)
    c.rect([x2 - 470, ty - 3, x2 - 190, ty + 27], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((x2 - 452, ty + 12), "搜索容器名或镜像", 10.5, FAINT, anchor="lm")
    c.rect([x2 - 176, ty - 3, x2 - 100, ty + 27], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((x2 - 138, ty + 12), "刷新", 11, MUTED, anchor="mm")
    docker_table(c, body, ty + 44)
    caption(c, body, "更新于 14:22:07 · 列表先返回，CPU/内存随后补齐；磁盘占用按需查询")
    save(c, path)


def render_kubernetes(path):
    c = Canvas(816)
    body = chrome(c, "Kubernetes")
    x1, y1, x2, _ = body
    y = hero(c, body, "Kubernetes 集群", "context kubernetes-admin@kubernetes · v1.30.4", "3 个节点")
    y = statgrid(c, body, y + 10, [("节点", "3"), ("命名空间", "12"), ("Pod", "86"), ("失败 Pod", "1")])

    nb = c.card([x1, y + 18, x2, y + 18 + 208], "节点", right="3 / 3")
    c.table(nb, ["节点名", "状态", "角色", "版本", "内网 IP", "Pod 数", "CPU", "内存"], [
        ["worker-01", {"kind": "pill", "label": "Ready", "fg": SUCCESS, "bg": SUCCESS_BG}, "worker", "v1.30.4", "192.168.100.33", "32",
         {"kind": "metric", "label": "37%", "pct": 37}, {"kind": "metric", "label": "58%", "pct": 58}],
        ["worker-02", {"kind": "pill", "label": "Ready", "fg": SUCCESS, "bg": SUCCESS_BG}, "worker", "v1.30.4", "192.168.100.34", "29",
         {"kind": "metric", "label": "22%", "pct": 22}, {"kind": "metric", "label": "41%", "pct": 41}],
        ["master-01", {"kind": "pill", "label": "Ready", "fg": SUCCESS, "bg": SUCCESS_BG}, "control-plane", "v1.30.4", "192.168.100.31", "25",
         {"kind": "metric", "label": "11%", "pct": 11}, {"kind": "metric", "label": "30%", "pct": 30}],
    ], [170, 100, 140, 100, 160, 80, 170, 170], ["l", "l", "l", "l", "l", "r", "l", "l"], row_h=42, head_h=30, first_style="strong")

    ns_top = y + 18 + 208 + 14
    nsb = c.card([x1, ns_top, x2, ns_top + 234], "命名空间", right="12")
    c.table(nsb, ["命名空间", "状态", "Pod", "运行中", "等待中", "失败", "存在时间"], [
        ["openrag", {"kind": "pill", "label": "Active", "fg": SUCCESS, "bg": SUCCESS_BG}, "18", "17", "0", "1", "21 天"],
        ["gzclaw", {"kind": "pill", "label": "Active", "fg": SUCCESS, "bg": SUCCESS_BG}, "41", "39", "1", "0", "4 个月"],
        ["monitoring", {"kind": "pill", "label": "Active", "fg": SUCCESS, "bg": SUCCESS_BG}, "14", "14", "0", "0", "4 个月"],
        ["kube-system", {"kind": "pill", "label": "Active", "fg": SUCCESS, "bg": SUCCESS_BG}, "13", "13", "0", "0", "4 个月"],
    ], [240, 110, 90, 90, 90, 90, 140], ["l", "l", "r", "r", "r", "r", "r"], row_h=38, head_h=30, first_style="link")
    caption(c, body, "更新于 14:23:12 · 节点用量来自 metrics-server")
    save(c, path)


def render_services(path):
    c = Canvas(660)
    body = chrome(c, "服务")
    x1, y1, x2, _ = body
    y = hero(c, body, "systemd 服务", "35 个单元 · 运行中 28 · 失败 0 · 未运行 7", "全部")
    ty = y + 6
    c.pill((x1, ty), "运行中 28", SUCCESS, SUCCESS_BG)
    c.pill((x1 + 100, ty), "失败 0", IDLE_FG, IDLE_BG)
    c.pill((x1 + 186, ty), "未运行 7", IDLE_FG, IDLE_BG)
    c.rect([x2 - 330, ty - 3, x2 - 100, ty + 27], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((x2 - 312, ty + 12), "搜索服务名或描述", 10.5, FAINT, anchor="lm")
    c.rect([x2 - 86, ty - 3, x2 - 10, ty + 27], fill="#FFFFFF", outline=BORDER, radius=9)
    c.text((x2 - 48, ty + 12), "刷新", 11, MUTED, anchor="mm")

    rows = [
        ["docker.service", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG}, "Docker Application Container Engine", "查看日志"],
        ["containerd.service", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG}, "containerd container runtime", "查看日志"],
        ["mysql.service", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG}, "MySQL Community Server", "查看日志"],
        ["nginx.service", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG}, "A high performance web server", "查看日志"],
        ["ssh.service", {"kind": "pill", "label": "运行中", "fg": SUCCESS, "bg": SUCCESS_BG}, "OpenBSD Secure Shell server", "查看日志"],
        ["kubelet.service", {"kind": "pill", "label": "已停止", "fg": IDLE_FG, "bg": IDLE_BG}, "kubelet: The Kubernetes Node Agent", "查看日志"],
        ["openrag.service", {"kind": "pill", "label": "未启动", "fg": IDLE_FG, "bg": IDLE_BG}, "OpenRAG backend (not installed)", "查看日志"],
    ]
    box = c.card([x1, ty + 44, x2, ty + 44 + 40 + 32 + 40 * len(rows) + 12])
    c.table([box[0] - 14, box[1] + 2, box[2] + 14, box[3]], ["单元", "状态", "描述", "操作"], rows,
            [260, 110, 620, 120], ["l", "l", "l", "l"], row_h=40, head_h=32, first_style="strong")
    caption(c, body, "更新于 14:24:03 · 服务资源用量在详情中展示，不保留历史")
    save(c, path)


def render_files_edit(path):
    h = 720
    c = Canvas(h, width=1000)
    term_h = 186
    list_w = 292

    c.rect([0, 0, list_w, h], fill=BG)

    bx = 10
    for icon in (icon_up, icon_home, icon_refresh):
        c.rect([bx, 10, bx + 26, 34], fill="#FFFFFF", outline=BORDER, radius=8)
        icon(c, bx + 6, 15)
        bx += 30
    c.rect([list_w - 32, 10, list_w - 8, 34], fill="#111827", radius=8)
    icon_up(c, list_w - 27, 15, "#FFFFFF")

    cx = 12
    for index, label in enumerate(("/", "home", "guozhi")):
        if index > 0:
            c.text((cx + 1, 47), "/", 10.5, FAINT)
            cx += 8
        wl = c.width(label, 10.5, bold=index == 2) + 8
        c.text((cx + 4, 47), label, 10.5, TEXT if index == 2 else MUTED, bold=index == 2)
        cx += wl

    c.rect([10, 66, list_w - 10, 90], fill="#FFFFFF", outline=BORDER, radius=8)
    c.text((20, 78), "搜索当前目录", 10, FAINT, anchor="lm")

    rows = [
        ("dir", "deploy-staging", "—", False),
        ("dir", "logs", "—", False),
        ("dir", ".ssh", "—", False),
        ("file", "measure_one.py", "777", True),
        ("file", "start_kyc_server_all.sh", "1.1 KB", False),
        ("file", "delcheck.py", "18.3 KB", False),
        ("file", "metrics-images.tar", "153 MB", False),
        ("file", "metric-2026-11-28.tar", "109 KB", False),
        ("file", "files_backup.sql", "73.2 KB", False),
    ]
    top = 100
    bottom = h - term_h - 10
    c.rect([10, top, list_w - 10, bottom], fill=CARD_BG, outline=BORDER, radius=10)
    ry = top + 6
    for kind, name, size, active in rows:
        if ry + 30 > bottom:
            break
        if active:
            c.rect([12, ry, list_w - 12, ry + 30], fill="#EEF3FF", radius=6)
        if kind == "dir":
            c.line([(20, ry + 18), (20, ry + 12), (24, ry + 12), (25.5, ry + 14), (29, ry + 14)], BORDER, 1.3)
        else:
            c.rect([21, ry + 12, 28, ry + 20], outline=MUTED, radius=1.5, width=1.1)
        c.text((34, ry + 16), name, 10.5, BRAND if active else TEXT, anchor="lm")
        c.text((list_w - 74, ry + 16), size, 9.5, FAINT, mono=True, anchor="ra")
        icon_edit(c, list_w - 46, ry + 10)
        icon_trash(c, list_w - 32, ry + 10)
        ry += 30
        c.line([(14, ry), (list_w - 14, ry)], "#F4F5F7")

    c.line([(list_w, 0), (list_w, h - term_h)], BORDER)

    # tab strip
    c.rect([list_w + 1, 0, 1000, 34], fill="#F2F4F7")
    c.line([(list_w, 34), (1000, 34)], BORDER)
    tabs = [("measure_one.py", True, True), ("start_kyc_server_all.sh", False, False)]
    tx = list_w + 6
    for name, active, dirty in tabs:
        tw = min(210, c.width(name, 10.5, bold=active) + 44)
        box = [tx, 6, tx + tw, 34]
        c.rect(box, fill="#FFFFFF" if active else "#E9ECF1", outline=BORDER if active else None, radius=7)
        c.text((tx + 9, 20), name, 10.5, TEXT if active else MUTED, bold=active, anchor="lm")
        if dirty:
            c.rect([tx + tw - 26, 17, tx + tw - 20, 23], fill=BRAND, radius=3)
        c.line([(tx + tw - 14, 17), (tx + tw - 8, 23)], MUTED, 1.1)
        c.line([(tx + tw - 8, 17), (tx + tw - 14, 23)], MUTED, 1.1)
        tx += tw + 4

    # editor body
    code = [
        ("import logging, time", DARK_TEXT),
        ("logging.basicConfig(level=logging.INFO, format=LOG_FORMAT)", DARK_TEXT),
        ("", DARK_TEXT),
        ("from sqlalchemy.orm import sessionmaker", DARK_TEXT),
        ("from openrag.database import SessionLocal, get_engine", DARK_TEXT),
        ("from openrag.models.import_file, workspace", DARK_TEXT),
        ("from openrag.services.file_deletion import delete_file_with_storage", DARK_TEXT),
        ("", DARK_TEXT),
        ("engine = get_engine()", DARK_TEXT),
        ("SessionLocal.configure(bind=engine)     # shares the app binding", DARK_MUTED),
        ("Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)", DARK_TEXT),
        ("db = Session()", DARK_TEXT),
        ("try:", DARK_TEXT),
        ("    row = db.get(file, int(__import__(\"sys\").argv[1]))", DARK_TEXT),
        ("    ws = db.get(Workspace, row.workspace_id)", DARK_TEXT),
        ("    started = time.monotonic()", DARK_TEXT),
        ("    delete_file_with_storage(db, row, ws)", DARK_TEXT),
        ("    print(\"wall_seconds\", round(time.monotonic() - started, 3))", DARK_TEXT),
        ("finally:", DARK_TEXT),
        ("    db.close()", DARK_TEXT),
    ]
    ey = 46
    for index, (text, color) in enumerate(code):
        c.text((list_w + 14, ey), f"{index + 1}", 9, "#B9C0CB", mono=True, anchor="ra")
        c.text((list_w + 26, ey), text, 9.5, color, mono=True, anchor="la")
        ey += 15

    # footer
    c.line([(list_w, h - term_h - 30), (1000, h - term_h - 30)], BORDER)
    c.text((list_w + 10, h - term_h - 15), "measure_one.py · 777 B · 0664 · 2026-10-29 16:34", 9, FAINT, anchor="lm")
    c.rect([1000 - 78, h - term_h - 25, 1000 - 10, h - term_h - 6], fill="#111827", radius=6)
    c.text((1000 - 44, h - term_h - 15), "保存", 9.5, "#FFFFFF", anchor="mm")

    # terminal
    c.rect([0, h - term_h, 1000, h], fill="#0F1115")
    c.rect([9, h - term_h + 9, 15, h - term_h + 15], fill="#3ECF8E", radius=4)
    c.text((21, h - term_h + 12), "终端 · guozhi@192.168.100.33", 10, "#93A0B4", anchor="lm")
    c.line([(952, h - term_h + 9), (958, h - term_h + 15)], "#93A0B4", 1.1)
    c.line([(958, h - term_h + 9), (952, h - term_h + 15)], "#93A0B4", 1.1)
    c.line([(978, h - term_h + 9), (984, h - term_h + 15)], "#93A0B4", 1.1)
    c.line([(984, h - term_h + 9), (978, h - term_h + 15)], "#93A0B4", 1.1)
    lines = [
        ("guozhi@prod-33:~$ python3 measure_one.py 42", "#D7DBE3"),
        ("wall_seconds 0.418", "#9AA4B2"),
        ("guozhi@prod-33:~$ ls -al deploy-staging | head -3", "#D7DBE3"),
        ("drwxrwxr-x  6 guozhi guozhi 4096 Nov 28 09:14 .", "#9AA4B2"),
        ("-rwxr-xr-x  1 guozhi guozhi 1128 Oct 30 08:52 start.sh", "#9AA4B2"),
        ("guozhi@prod-33:~$ ", "#D7DBE3"),
    ]
    ly = h - term_h + 34
    for text, color in lines:
        c.text((10, ly), text, 9.5, color, mono=True)
        ly += 15

    save(c, path)


def render_agent(path):
    c = Canvas(800)
    body = chrome(c, "Docker")
    x1, y1, x2, _ = body
    y = hero(c, body, "Docker 引擎", "v29.2.1 · Ubuntu 24.04.3 LTS · 存储驱动 overlayfs", "63/92 运行中")
    y = statgrid(c, body, y + 10, [("运行中", "63 / 92"), ("已停止", "29"), ("镜像", "87"), ("CPU 合计", "310.23%")])
    docker_table(c, body, y + 22)
    c.rect([1, 1, 340, c.size[1] - 2], outline=BRAND, radius=2, width=2)
    caption(c, body, "第一列是 Agent 对话：会话绑定当前服务器，可直接调用 server_console")
    save(c, path)


def button(c, x, y, label, primary=False, width=None):
    w = width or (c.width(label, 11.5) + 20)
    c.rect([x, y, x + w, y + 30], fill="#111827" if primary else "#FFFFFF", outline=None if primary else BORDER, radius=9)
    c.text((x + w / 2, y + 15), label, 11.5, "#FFFFFF" if primary else MUTED, anchor="mm")
    return w + 6


def icon_download(c, x, y, color=MUTED):
    c.line([(x + 7, y + 2), (x + 7, y + 10)], color, 1.4)
    c.line([(x + 3, y + 7), (x + 7, y + 11)], color, 1.4)
    c.line([(x + 11, y + 7), (x + 7, y + 11)], color, 1.4)
    c.line([(x + 2, y + 14), (x + 12, y + 14)], color, 1.4)


def icon_edit(c, x, y, color=MUTED):
    c.line([(x + 2, y + 12), (x + 10, y + 4)], color, 1.4)
    c.line([(x + 10, y + 4), (x + 12, y + 6)], color, 1.4)
    c.line([(x + 12, y + 6), (x + 4, y + 14)], color, 1.4)
    c.line([(x + 4, y + 14), (x + 2, y + 12)], color, 1.4)


def icon_trash(c, x, y, color=ERROR):
    c.line([(x + 2, y + 4), (x + 12, y + 4)], color, 1.3)
    c.line([(x + 5, y + 4), (x + 5, y + 2)], color, 1.3)
    c.line([(x + 9, y + 4), (x + 9, y + 2)], color, 1.3)
    c.rect([x + 3.5, y + 4, x + 10.5, y + 14], outline=color, radius=1.5, width=1.3)


def render_files(path):
    c = Canvas(800)
    body = chrome(c, "Docker")
    x1, y1, x2, _ = body
    y = hero(c, body, "Docker 引擎", "v29.2.1 · Ubuntu 24.04.3 LTS · 存储驱动 overlayfs", "63/92 运行中")
    y = statgrid(c, body, y + 10, [("运行中", "63 / 92"), ("已停止", "29"), ("镜像", "87"), ("CPU 合计", "310.23%")])
    docker_table(c, body, y + 22)
    c.rect([588, 1, 976, c.size[1] - 2], outline=BRAND, radius=2, width=2)
    caption(c, body, "第三列：文件浏览在上、SSH 终端在下，中间可拖动调整高度")
    save(c, path)

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    for name, fn in [
        ("overview", render_overview),
        ("docker", render_docker),
        ("files", render_files),
        ("kubernetes", render_kubernetes),
        ("services", render_services),
        ("agent", render_agent),
        ("files-edit", render_files_edit),
    ]:
        target = os.path.join(here, f"{name}.png")
        fn(target)
        print("wrote", target)
