=== AI Tool Match Assistant ===
Contributors: aitoolmatch
Tags: ai chatbot, chatbot, ai assistant, live chat, customer service
Requires at least: 5.8
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An AI chatbot that answers your visitors with the content of your own website. Never makes up prices. Leads go straight to your inbox.

== Description ==

AI Tool Match Assistant adds an AI chat window to your WordPress site. It reads the public pages of your website and answers visitor questions about opening hours, prices, delivery, returns, bookings and more, day and night.

**Why site owners choose it**

* **No setup work.** Enter your web address and your assistant is ready within a minute. No training documents, no flows to build.
* **Never makes things up.** Prices, times, phone numbers and addresses are only mentioned when they are literally on your site. If it doesn't know, it says so.
* **Turns questions into leads.** When it can't answer, the visitor leaves a name and email or phone number. You get it by email right away.
* **Learns every week.** A short weekly email lists the questions it couldn't answer. Add the answer once and it knows from then on.
* **Stays up to date.** Change your site and the assistant reads it again automatically.
* **Your brand style.** Colours and logo come from your website. It answers in the language the visitor writes in.
* **Privacy first.** Conversations are stored in the EU and deleted automatically after 12 months. Visitors always see they are chatting with AI. A GDPR data processing agreement is included.

**How it works**

1. Install and activate the plugin.
2. Go to Settings > AI Assistant and click "Create my assistant". Try it on your own site, then choose a plan.
3. Paste your 10-character assistant code and save. Done.

Works with any theme, WooCommerce, Elementor, Divi and other page builders. The widget loads asynchronously and runs in its own shadow root, so it doesn't slow your pages down or clash with your theme.

**Pricing**

Basic $49, Plus $89 and Premium $129 per month (500, 1,500 or 4,000 conversations). Pay yearly and you pay for 10 months, and the first month is free. Prices in euros for the Netherlands: [aitoolmatch.nl/assistent](https://aitoolmatch.nl/assistent/).

== External services ==

This plugin connects to the AI Tool Match assistant service to show the chat window. This is required for the plugin to work.

* On every front-end page, the visitor's browser loads the widget script from `https://aitoolmatch.nl/assistent/w.js`.
* The widget loads your assistant's settings and sends the questions a visitor types, plus a random conversation id, to `https://assistent.aitoolmatch.nl`. If a visitor chooses to leave contact details, those are sent too so they can be emailed to you.
* Nothing is loaded until you enter an assistant code. No data is sent from your WordPress admin.

The service is provided by AI Tool Match: [Terms](https://aitoolmatch.nl/algemene-voorwaarden/) · [Privacy policy](https://aitoolmatch.nl/privacy.html)

== Installation ==

1. In WordPress go to Plugins > Add New, search for "AI Tool Match Assistant" and click Install, then Activate. Or upload the zip under Plugins > Add New > Upload Plugin.
2. Go to Settings > AI Assistant.
3. Click "Create my assistant" if you don't have one yet, or paste your assistant code and click Save.

== Frequently Asked Questions ==

= Do I need an account? =

You can try the assistant on your own site without an account. To keep it live you choose a plan at aitoolmatch.nl. You then get an assistant code and access to a portal with conversations and leads.

= Where does the assistant get its answers? =

Only from the public pages of your own website, plus any fixed answers you add in the portal.

= Will it make up prices or opening hours? =

No. Amounts, times, phone numbers and addresses that are not literally on your site are left out. If it doesn't know, it asks the visitor to leave their details.

= Which languages does it speak? =

It answers in the language the visitor writes in, such as English, Dutch, German, French and Spanish.

= Does it slow down my site? =

No. The script loads asynchronously after your page and is about 15 KB.

= Can I hide it on mobile? =

Yes, there is an option for that on the settings page.

== Screenshots ==

1. The assistant answering a question on a website.
2. A visitor leaving contact details when the answer isn't on the site.
3. The settings page in WordPress.

== Changelog ==

= 1.0.0 =
* First release.
