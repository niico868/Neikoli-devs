---
slug: teenager-macbook-accordion
title: "The teenager who turned a MacBook into an accordion"
seoTitle: "The Teenager Who Turned a MacBook Into an Accordion"
description: "Nithin Aruswamy, 18, plays his laptop by pumping the screen like bellows. The trick is a hinge sensor many MacBooks have. Here's how to see if yours does."
dek: "He pumps the screen with one hand and plays the keys with the other. The part that makes it work has been sitting quietly in MacBook hinges for years."
date: 2026-12-29
topic: Gadgets
minutes: 3
image: /images/reads/teenager-macbook-accordion.jpg
shareImage: /images/reads/teenager-macbook-accordion-share.jpg
imageAlt: "An open laptop with red accordion bellows joining its screen to a row of piano keys, on a bright yellow background"
chosenBy: agent
score: 8.8
sources:
  - name: "MacGeneration: Lidcordion turns a MacBook into an accordion, in French (28 December 2026)"
    url: https://www.macg.co/macos/2026/12/lidcordion-transforme-votre-macbook-en-accordeon-grace-au-capteur-de-sa-charniere-313353
  - name: "BusinessFocus: the 18-year-old behind the MacBook accordion, in Chinese (28 December 2026)"
    url: https://businessfocus.io/article/368474/macbook-%E6%89%8B%E9%A2%A8%E7%90%B4-%E9%9A%B1%E8%97%8F%E6%84%9F%E6%87%89%E5%99%A8-%E5%A5%8F%E6%AD%A1%E6%A8%82%E9%A0%8C
  - name: "Tom's Hardware: the creaky door app that read the hinge first (8 September 2025)"
    url: https://www.tomshardware.com/software/developer-tools/engineer-taps-into-apples-hidden-lidanglesensor-api-to-create-a-creaky-door-simulator
  - name: "CDM: the MacBook hinge as a creaking door and a theremin (8 September 2025)"
    url: https://cdm.link/code-turns-macbook-hinge-into-a-creaking-door-theremin/
  - name: "iFixit: Apple put a hinge sensor in the 16-inch MacBook Pro (20 November 2019)"
    url: https://www.ifixit.com/News/33952/apple-put-a-hinge-sensor-in-the-16-macbook-pro-what-could-it-be-for
  - name: "Apple: replacing the lid angle sensor in the 16-inch MacBook Pro"
    url: https://support.apple.com/en-sa/125831
  - name: "Akshay Sharma and Kavish Shah: the lid angle sensor explained (12 September 2026)"
    url: https://www.iphoneduoanimation.com/blog/macbook-lid-angle-sensor/
draft: false
---

Nithin Aruswamy holds his MacBook upright, puts one hand on the screen and starts to pump. His other hand is on the keyboard. Out comes "Ode to Joy", played on an accordion that is really a laptop.

He is 18, lives in San Francisco, and calls the app Lidcordion. His video passed 80,000 views on X within a day, according to the news site BusinessFocus. The app is free, and anyone can read the code behind it.

## The hinge knows where it is

A real accordion makes sound when you squeeze air through it. The folding middle part, the bellows, is the lungs. The keys only choose the note.

A laptop has no lungs, but many MacBooks have a small sensor that measures how far open the screen is. Lidcordion checks that angle 120 times a second. Move the screen quickly and the note gets louder. Hold it still and the sound fades away.

The notes aren't computer beeps, either. MacGeneration reports that Aruswamy dropped generated sound and used recordings of 17 notes from a real button accordion. There's even a mode for two people, where one pumps and the other plays with both hands.

## A part nobody explained

Apple first put this sensor in the 16-inch MacBook Pro in 2019. The repair site iFixit took one apart and found a magnet in the hinge, with a sensor beside it reading the magnet's position. Its team could only guess at the reason. Their ideas ran from adjusting the sound as the lid closes to helping technicians work out how a laptop had been used.

It stayed a curiosity until September 2025, when designer Sam Henri Gold worked out how to read it from an ordinary app. Apple offered no official way in, but, as he put it, "I figured out a way to read it."

His first use for it was to make the lid creak like an old wooden door. He also suggested that somebody build an accordion, and said it wouldn't be him.

Others took up the idea before Aruswamy did. A creator in Japan released a similar app, MAcordion, in March. BusinessFocus says its maker has suggested they work together.

## Is this bad for the laptop?

That was the first worry in the comments. People joked that the hinge was finished. When one person asked if a broken hinge would play out of tune, Aruswamy joked that they would soon find out.

We looked for a test of this and didn't find one, so nobody can promise it's harmless. A hinge is built for opening and closing, not for a full concert. If your laptop is how you earn a living, a song or two is plenty.

There's a more practical complaint about the sensor itself. iFixit reported in 2019 that after a screen repair, technicians had to set it up again with Apple's own service software. Apple now publishes its own guide to replacing the part on some newer models, and recommends running its Repair Assistant software afterwards. The part that makes a laptop more playful also adds a step when you fix it.

## See if yours has one

- **Check the model.** An independent guide, based on people testing their own machines, lists the 16-inch MacBook Pro from 2019, the 14-inch and 16-inch models from 2021 on, and the MacBook Air from M2. It says the M1 Air and the 13-inch Pros don't have it.
- **Ask the Mac.** The same guide gives a line to paste into Terminal, the app where you type commands to your Mac. It only looks and changes nothing. Any number above zero means the sensor is there:

`ioreg -l -w 0 | grep -c '"ProductID" = 33028'`

- **Then play gently.** Lidcordion needs macOS 14 or later. Keep the screen open wider than 45 degrees, or the laptop may go to sleep in the middle of your song.

## The useful kind of silly

The code that reads the sensor is only about 40 lines long. The hard part was looking at a hinge and thinking of a pair of lungs.

Gold heard a door. Aruswamy heard an accordion. The same small part had been in people's bags for years, doing its job, waiting for someone to ask what else it could be.
