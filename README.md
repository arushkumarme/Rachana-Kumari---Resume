<div align="center">

<img src=".github/media/banner.svg" alt="Rachana Kumari, Hindi teacher, Mother Teacher, art and craft: a storybook portfolio" width="100%">

<br>

### A teaching portfolio that opens like a picture book.

**[✦ Open the live site ✦](https://arushkumarme.github.io/Rachana-Kumari---Resume/)**

<br>

![13+ years teaching](https://img.shields.io/badge/teaching-13%2B_years-E07A3A?style=for-the-badge&labelColor=1F2C52)
![7 schools](https://img.shields.io/badge/schools-7-F4C95D?style=for-the-badge&labelColor=1F2C52)
![English and Hindi](https://img.shields.io/badge/language-English_%7C_हिंदी-A9C6A6?style=for-the-badge&labelColor=1F2C52)

![HTML](https://img.shields.io/badge/HTML-hand--written-2F5A43?style=flat-square)
![CSS](https://img.shields.io/badge/CSS-no_framework-2F5A43?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-2F5A43?style=flat-square)
![Build](https://img.shields.io/badge/build_step-none-2F5A43?style=flat-square)
![Phone ready](https://img.shields.io/badge/phone-first-2F5A43?style=flat-square)

</div>

---

## ✦ The idea

Most teaching applications are one page of A4. This one is a **storybook**.

When a principal opens the link, a book drifts in under a night sky, opens by itself and reads *"Once upon a classroom…"*. Then the camera dives into the page, Hindi letters burst past the screen, and the portfolio lands: a watercolour scene with a kite, a pencil and an open book with **क** on its page.

From there, every section is something to explore rather than read:

<table>
<tr>
<td width="50%" valign="top">

**📖 Her story**
A polaroid of Rachana at her desk in a Class IV classroom, with her teaching philosophy beside it.

**🌙 Strengths, under the stars**
Six things she brings to a school, set in a night sky that a constellation draws itself across.

**🧭 Seven schools, one calling**
A timeline from 2007 to today, traced by a paper plane as you scroll.

</td>
<td width="50%" valign="top">

**📚 A shelf full of learning**
Her qualifications are books. Pick one off the shelf and it opens.

**✍️ A live Class IX–X Hindi period**
Rahim's doha writes itself on a chalkboard. Tap any word for its meaning, tap **पानी** to watch one word split into three meanings (श्लेष अलंकार), then take a six-question, Board-exam-style alankar quiz with streaks and a score.

**💌 Get in touch**
One tap to email, call, or find her on the map.

</td>
</tr>
</table>

The whole site switches between **English and हिंदी** with one button.

---

## ✦ A look inside

<div align="center">

<img src=".github/media/hero.jpg" alt="Hero section: her name in large type beside a watercolour scene of trees, a kite and an open Hindi book" width="100%">

<br><br>

<table>
<tr>
<td width="50%"><img src=".github/media/story.jpg" alt="Her story, with a polaroid photo of Rachana at her desk"></td>
<td width="50%"><img src=".github/media/strengths.jpg" alt="Strengths section set in a starry night sky"></td>
</tr>
<tr>
<td align="center"><sub><b>Her story</b>: a polaroid and a philosophy</sub></td>
<td align="center"><sub><b>Strengths</b>: lessons children look forward to</sub></td>
</tr>
<tr>
<td width="50%"><img src=".github/media/journey.jpg" alt="Timeline of seven schools starting in 2007"></td>
<td width="50%"><img src=".github/media/bookshelf.jpg" alt="Qualifications shown as books on a shelf"></td>
</tr>
<tr>
<td align="center"><sub><b>Journey</b>: seven schools, one calling</sub></td>
<td align="center"><sub><b>Learning</b>: a shelf of qualifications</sub></td>
</tr>
<tr>
<td colspan="2"><img src=".github/media/mini-lesson.jpg" alt="Chalkboard showing Rahim's doha with पानी fanning out to three meanings, next to an alankar quiz card"></td>
</tr>
<tr>
<td colspan="2" align="center"><sub><b>Mini-lesson</b>: one word, three meanings, then spot the alankar</sub></td>
</tr>
</table>

</div>

### 📱 Built for the phone first

Most people will open the link on a phone, so the phone gets its own layout, not a squeezed desktop one.

<div align="center">
<table>
<tr>
<td align="center" width="50%"><img src=".github/media/phone-intro.jpg" alt="Phone view: the storybook opening under a starry sky" width="260"></td>
<td align="center" width="50%"><img src=".github/media/phone-hero.jpg" alt="Phone view: the hero section after the book opens" width="260"></td>
</tr>
<tr>
<td align="center"><sub>The book opens by itself…</sub></td>
<td align="center"><sub>…and dives into the portfolio</sub></td>
</tr>
</table>
</div>

---

## ✦ The opening, frame by frame

```mermaid
flowchart LR
    A["🌌 Night sky<br/>book drifts in"] --> B["📖 Book opens<br/>by itself"]
    B --> C["✨ 'Once upon<br/>a classroom…'"]
    C --> D["🎥 Camera dives<br/>into the page"]
    D --> E["🔤 Hindi letters<br/>burst past"]
    E --> F["🏞️ Portfolio<br/>lands"]
```

About six seconds from start to finish. **Skip intro ›** jumps straight in, the intro plays once per visit, and anyone whose device asks for reduced motion goes straight to the portfolio.

---

## ✦ What makes it move

| | |
| --- | --- |
| 🎨 **Watercolour everywhere** | SVG filters give every illustration a painted, paper-grain edge. |
| 🪁 **Layered hero scene** | The illustration is split into depth layers that drift at different speeds as you move. |
| ✍️ **Self-writing chalkboard** | The doha writes itself in chalk the first time the board comes into view, and पानी draws arcs to its three meanings. |
| 🌸 **Little surprises** | Falling petals, a marquee of ribbons, a constellation, a shooting star, a signature that signs itself. |
| 🧈 **Smooth scrolling** | [Lenis](https://github.com/darkroomengineering/lenis) on desktop; native momentum scrolling on phones. |
| 📳 **Feels like an app** | A full-screen phone menu, gentle haptics on tap, and the browser bar tinted to match each section. |
| 🔋 **Light on the battery** | Animations in sections you can't see are paused, and scroll work runs at most once per frame. |

---

## ✦ Run it on your computer

It is a plain static site: open the folder and serve it. No install, no build.

```bash
python -m http.server 5173
```

Then open **http://localhost:5173**. Add **`?intro`** to the address to replay the opening book.

## ✦ Publish it with GitHub Pages

1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and **Save**.
3. After a minute or two it is live at **https://arushkumarme.github.io/Rachana-Kumari---Resume/**

---

## ✦ What's in the box

```text
.
├── index.html          the whole page
├── css/
│   ├── style.css       layout, colours and the watercolour look
│   └── motion.css      every animation, plus the phone layout
├── js/
│   ├── main.js         intro book, timeline, bookshelf, doha board + alankar quiz, language switch
│   └── motion.js       scroll effects, phone menu, smooth scrolling, contact cards
├── assets/             her photo and the downloadable résumé
└── .github/media/      the banner and screenshots in this README
```

---

<div align="center">

**Fonts** by Google Fonts: Fraunces, Nunito, Caveat, Hind and Tiro Devanagari Hindi
**Smooth scrolling** by [Lenis](https://github.com/darkroomengineering/lenis)
Every illustration and line of code here was made for this portfolio.

<br>

*हर बच्चा एक कहानी है, जो लिखे जाने का इंतज़ार कर रही है।*
<sub>Every child is a story waiting to be written.</sub>

<br>

Made with ❤️ for **Rachana Kumari**

</div>
