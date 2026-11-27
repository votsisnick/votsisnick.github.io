NICK VOTSIS — Landing page v02

V02 preserves V01 composition, images, navigation, 252 px glass and 2x magnification. Chrome uses the original SVG renderer; Safari uses the Canvas renderer tested separately by the designer. No test buttons or status labels. If Canvas fails, a plain 2x DOM lens is used instead. The fallback may lack distortion.

Run locally: open this folder in VS Code, Terminal > New Terminal, then:
python3 -m http.server 8000 --bind 127.0.0.1
Open http://127.0.0.1:8000/ in Safari and Chrome. Stop any previous server with Control+C first. Do not use file:// for Canvas testing, because local image readback can be blocked.

The loupe disappears on navigation, is disabled for narrow/touch screens, and can be suspended with Escape (leave/reenter to resume) or toggled with the keyboard-focusable control.

Other pages are still draft placeholders; mobile layout and typography are unchanged from V01. Merriweather Sans Light is requested from Google Fonts with Arial fallback. Original images are included; no changes to image files. This update does not require React or any extra software.

Keep V01 as a backup.
