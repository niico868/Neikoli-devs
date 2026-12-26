#!/usr/bin/env python3
"""Exact post times from Instagram post codes, in Trinidad time.
Usage: python3 window.py <YYYY-MM-DD run date> <code> [<code> ...]
Marks posts inside the window: 8pm the evening before the run date to 4am on the run date."""
import sys, datetime as d
A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
TT = d.timezone(d.timedelta(hours=-4))
day = d.datetime.strptime(sys.argv[1], '%Y-%m-%d').replace(tzinfo=TT)
lo, hi = day - d.timedelta(hours=4), day + d.timedelta(hours=4)
print('window', lo.isoformat(), 'to', hi.isoformat())
for c in sys.argv[2:]:
    n = 0
    for x in c: n = n * 64 + A.index(x)
    t = d.datetime.fromtimestamp(((n >> 23) + 1314220021721) / 1000, TT)
    print(c, t.strftime('%a %d %b %H:%M'), 'IN' if lo <= t <= hi else 'last 24h' if hi - d.timedelta(hours=24) <= t <= hi else 'older')
