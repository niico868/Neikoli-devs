---
slug: couch-drum-kit
title: "This couch is a working drum kit, thanks to a camera and a mic"
seoTitle: "Sofa Drums: How a Couch Became a Working Drum Kit"
description: "A designer in Buenos Aires turned a sofa and cushions into a nine-piece drum kit with a camera and a microphone. Here's how it works, and where it still slips."
dek: "Two drumsticks, a grey sofa and an ordinary camera and microphone. The clever part is how the two senses split the job."
date: 2026-12-31
topic: AI
minutes: 4
image: /images/reads/couch-drum-kit.jpg
shareImage: /images/reads/couch-drum-kit-share.jpg
imageAlt: "A young man on a stool drums on a grey living-room sofa with wooden sticks while glowing neon pad outlines labelled crash, ride, hi-hat and toms sit on each cushion, and two lit kick pads rest under his bare feet"
tags: ['sofa drums', 'drum kit', 'computer vision', 'transient detection', 'javpixel art', 'audio latency']
chosenBy: owner
score: 9.0
sources:
  - name: "Jav (@javpixel_art) on X: the original couch drum kit video (29 December 2026)"
    url: https://x.com/javpixel_art/status/2138019181140320747
  - name: "Jav on X: reply on missed hits and camera angles (29 December 2026)"
    url: https://x.com/i/web/status/2138028205588005304
  - name: "Jav on X: reply on open-sourcing it (30 December 2026)"
    url: https://x.com/i/web/status/2138290501035896868
  - name: "Habr: Sofa Drums project report and reader comments, in Russian (30 December 2026)"
    url: https://habr.com/ru/articles/1126980/
  - name: "Digg: views and saves across posts of the video (30 December 2026)"
    url: https://digg.com/ai/c2tjf171
  - name: "Javstuff: portfolio of Javier D'Amico (Jav)"
    url: https://javstuff.com/
  - name: "Sofa Drums: an independent browser version, not made by Jav (checked 30 December 2026)"
    url: https://sofadrums.com/
draft: false
---

Jav sat down on a wooden stool in front of a grey sofa, picked up two drumsticks and played a fast metal beat on the cushions. In the room, the cushions made their usual soft thud. Through the speakers, it sounded like a full drum kit, cymbals and double kick included.

Jav is Javier D'Amico, a digital artist and designer in Buenos Aires. The one-minute video went up on X on December 29. By the next evening it had passed 1.2 million views there, and the post had been saved more than 8,000 times.

<blockquote class="twitter-tweet" data-dnt="true"><p lang="en" dir="ltr">I built my own drum kit out of my couch and a few cushions.</p>Jav (@javpixel_art) <a href="https://x.com/javpixel_art/status/2138019181140320747">Watch the video on X, 29 December 2026</a></blockquote>
<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>

*Video: Jav (@javpixel_art) on X. Shown here as an embed of the original post.*

## One sense says where, the other says when

In the post, Jav says the kit combines computer vision with audio transient detection. Both sound harder than they are.

Computer vision is software that understands what a camera sees. Here it watches the stick tips and feet, and works out which of nine zones each hit lands in: a left and right kick, snare, hi-hat, two toms, a ride and two crash cymbals.

A transient is the sharp spike at the very start of a sound, the "tok" when wood meets fabric. A microphone catches that spike almost instantly, so it knows exactly when a hit happened and roughly how hard.

Neither would be enough alone. A camera can be a beat behind, and a microphone can't tell the snare cushion from the tom cushion. Put together, the camera answers "where" and the microphone answers "when, and how hard". Each hit then plays a recorded metal drum sound matched to its estimated force, so a soft tap sounds soft.

## What it still gets wrong

Jav is open about the gaps. In a reply under the video, Jav wrote that some hits still fade, especially on the snare, and that a better angle or a second camera pointed at the feet would help.

Drummers raise a bigger worry: delay. Readers of Habr, a Russian tech site, asked about latency, the gap between a hit and its sound. One argued that even about 30 milliseconds starts to feel wrong when you play. No delay figures for this setup have been published, so treat it as a brilliant demo rather than a stage instrument.

A cushion also doesn't bounce back like a drum head. Jav says the pillow was simply what felt nice to hit, and that a practice pad works too.

## Can you try it?

Not Jav's version yet. Asked whether it would be sold, Jav replied that it will "probably" be open sourced, and answered "Soon!" to people asking for the code.

Someone else has already built an independent browser version at [sofadrums.com](https://sofadrums.com/). It says it is free with no account, that camera and microphone are processed on your own device, and that it is not affiliated with Jav. It is brand new and says it hasn't been tested on phones, so treat it as a toy. You can tap its on-screen cushions or use your keyboard without turning on the camera at all.

## The lesson isn't about drums

No special hardware went into this. A camera, a microphone and a couch. The smart move was splitting the problem: give each cheap tool the one job it does well, then let them check each other.

That habit works far beyond music. Before you buy the expensive tool, ask whether two ordinary ones could cover each other's blind spots.
