# £100k Tax Trap & Childcare

A fast, offline-first UK 2026/27 calculator modelling the **£100,000–£125,140 60%+ marginal tax trap** and the **30 Hours Free Childcare / Tax-Free Childcare £100k cliff**. Compute the exact Pension Salary Sacrifice (or Relief at Source contribution) needed to restore your Adjusted Net Income to £100,000.

Live site: [https://peterkuo.github.io/uk-100k-trap/](https://peterkuo.github.io/uk-100k-trap/) · Directory: [Web Apps by TaiOne](https://peterkuo.github.io/webApps/)

## Regional scope & disclaimer

- **Applies to Great Britain & Northern Ireland (`GB`)** using **HMRC & Scottish Government 2026/27 tax year** thresholds:
  - Personal Allowance: £12,570, tapered by £1 for every £2 of Adjusted Net Income above £100,000 (zeroed at £125,140).
  - England, Wales & Northern Ireland Income Tax: 20% / 40% / 45% (60% effective marginal Income Tax in the taper zone, 62% with Employee NI).
  - Scotland Income Tax: 19% / 20% / 21% / 42% / 45% / 48% (67.5% effective marginal Income Tax in the taper zone, 69.5% with Employee NI).
  - Employee Class 1 National Insurance (Category A): 8% (£12,570–£50,270) and 2% above £50,270.
  - Standard Pension Annual Allowance: £60,000.
  - Childcare cliff: 30 Hours Free Childcare and Tax-Free Childcare eligibility drops to £0 if expected Adjusted Net Income exceeds £100,000.
- **Local estimation only — not formal tax or legal advice.** All calculations run locally in your browser; zero financial inputs are uploaded.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML** to save a self-contained single HTML file that works offline without a server or network connection.

For iPhone and iPad, use Safari’s Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome’s menu and choose **Install** or **Add to Home screen**.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-100k-trap/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, and user inputs. Local previews, offline launches, and downloaded files skip counting.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/state-test.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
