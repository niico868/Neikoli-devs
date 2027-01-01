---
slug: gemini-code-stolen
title: "Someone hacked Google over Christmas and stole code from its Gemini AI"
seoTitle: "Gemini 4 Code Theft: What Was Taken, and What We Don't Know"
description: "An intruder copied code from two Google Gemini 4 models over Christmas. Here's what Google confirmed, what it hasn't said, and how to protect your own login."
dek: "They got in through a problem with one employee's login. Google says it has seen no sign that customer data was touched, but it hasn't said whether the thief also took what the AI learned in training, and that's the part some experts are worried about."
date: 2027-01-01
topic: AI
minutes: 4
image: /images/reads/gemini-code-stolen.jpg
shareImage: /images/reads/gemini-code-stolen-share.jpg
imageAlt: "A steel safe with a red Christmas bow on top stands open in the snow, with rows of glowing green code streaming out and a blank staff badge hanging from its handle"
collage: /images/reads/gemini-code-stolen-collage.jpg
collageAlt: "Five animated 3D panels: a safe with a Christmas bow spilling glowing code, a block marked code with a copied-pages symbol beside a block marked weights with a question mark, a staff badge hanging from a padlock, locked server racks, and a phone showing a fingerprint"
tags: ['google gemini', 'gemini 4 carbon', 'gemini 4 hydrogen', 'model weights', 'data breach', 'passkeys', 'account security']
postedAt: '2027-01-01T08:56:00-04:00'
chosenBy: owner
score: 8.3
sources:
  - name: "Google: Unauthorized exfiltration from a testing environment (29 December 2026)"
    url: https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/
  - name: "Alphabet: Form 8-K filed with the US Securities and Exchange Commission (29 December 2026)"
    url: https://www.sec.gov/Archives/edgar/data/1652044/000165204426000091/goog-20261224.htm
  - name: "Bloomberg, via Insurance Journal: Google says hacker stole Gemini AI code (30 December 2026)"
    url: https://www.insurancejournal.com/news/national/2026/12/30/897497.htm
  - name: "The Next Web: code, weights and what Google left open (29 December 2026)"
    url: https://thenextweb.com/news/google-gemini-4-code-stolen-hydrogen-carbon-breach
  - name: "Al Jazeera: experts call for clarity on the breach (30 December 2026)"
    url: https://www.aljazeera.com/economy/2026/12/30/google-says-hackers-stole-code-from-gemini-ai-models
  - name: "ABC News Australia: Google's own safety warning about Carbon (30 December 2026)"
    url: https://www.abc.net.au/news/2026-12-30/stolen-google-gemini-ai-hydrogen-carbon-codes-warning/107545856
  - name: "The New Stack: code versus model weights (30 December 2026)"
    url: https://thenewstack.io/google-gemini-code-theft/
  - name: "Google Account Help: sign in with a passkey (checked 1 January 2027)"
    url: https://support.google.com/accounts/answer/13548313
draft: false
---

On Christmas Eve and Christmas Day, somebody got into a Google cloud system where the company tests its Gemini AI models, and they left with copies of code from two of them, Gemini 4 Hydrogen and Gemini 4 Carbon. Bloomberg calls it one of the first known attacks of its kind to succeed against a major AI company.

Google told the public about it on December 29, and it hasn't named a suspect. It says the attacker used a weakness "involving an employee credential". A credential is anything that proves to a computer that you are who you say you are, like a password or a security key. Google hasn't explained which kind it was or what went wrong with it.

## What Google says is safe

The two models weren't secret, because both were already widely available to the public. Google also says it has seen no sign that the thief reached customer, user or training data, changed the models, had help from somebody inside the company, or got to anything that hasn't been released yet.

The company says it has locked the intruder out and is working with the FBI on the case. Its statement doesn't ask people who use Gemini to do anything. Its parent company, Alphabet, did report the theft to the US markets regulator as a "material" incident, which is the label for news that investors need to know about.

## What Google hasn't told us yet

Google's statement only talks about code. It never mentions something called weights, and that is what people in the industry want to know about.

Weights are the numbers an AI model ends up with after it has been trained, and they hold what it learned. It helps to think of a famous restaurant. The code is like the plans for the kitchen, with the layout, the equipment and the house rules. The weights are like the chef's years of practice. If you steal the kitchen plans, you still can't cook like her, but if you could take her skill as well, you could open your own version of the restaurant.

It works much the same way with AI. Somebody who had the weights and enough computing power could run their own private copy of the model, without the safety filters that Google puts around it. That matters most with Carbon, because ABC News in Australia reports that Google's own safety review warned the model could give serious help with biological or cyber attacks if those safeguards were gone.

We don't know whether the weights were taken, because Google hasn't said yes or no. When Bloomberg asked exactly what type of code was stolen, the company declined to say.

## What the experts think happened

Toby Walsh, chief scientist at the UNSW AI Institute in Sydney, thinks it's "highly likely" that the weights were taken too, since he sees them as arguably the biggest prize. That is his own judgement, and nothing made public so far confirms it.

Other experts are more cautious. Bill Howe, who co-founded a responsible AI centre at the University of Washington, told Al Jazeera he doubts that the code by itself would help a rival much. He would be more concerned about stolen weights, although he says taking them would mean moving an enormous amount of data. The New Stack also reports that a person familiar with the investigation told the Financial Times it would be hard to rebuild either model from the code.

What they share is a wish for a straight answer. Howe wants Google to be specific about what was taken, and Helen Toner, a former OpenAI board member, wants the company to say clearly whether the weights were part of it.

## How to make your own logins safer today

We don't know exactly how this login weakness worked, so nobody can promise that one setting would have stopped it. Stolen logins are still one of the oldest ways into a system, as Bloomberg's report points out, and there are three things you can do today to make yours harder to use.

1. **Check who is signed in to your account.** Open [google.com/devices](https://google.com/devices) and sign out of any phone or computer you don't recognise.
2. **Add a passkey.** A [passkey](https://myaccount.google.com/signinoptions/passkeys) lets you sign in with your fingerprint, your face or your phone's PIN instead of a password, and Google says it can't be copied or handed over by accident. Your old password may still work after you add one, so if a page asks you for it when you weren't expecting that, stop and check the web address first. Only set up a passkey on a device that belongs to you, because anyone who can unlock that device can get into the account.
3. **If you run a business or a website, check who still has access.** Write down everyone who can log in, including the designer you worked with two years ago, and remove anyone who doesn't need it anymore. Then do the same for the test copy of your site, and keep real customer details out of it.

As far as Google has told us, the intruder didn't get in through the Gemini app that people use every day. They got in through a system that was there for testing. Most of us have something like that too, whether it's an old account, a spare laptop or a website we never finished, and it's worth checking who can still get into it.
