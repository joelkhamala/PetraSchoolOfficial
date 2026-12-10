PETRA EDUCATION CENTRE – WEBSITE
================================
Live at: https://www.petraschoolsirisia.sc.ke  (petraschoolsirisia.sc.ke redirects here)
Source:  https://github.com/joelkhamala/PetraSchoolOfficial (GitHub Pages, main branch)

Keep the CNAME file in the repository: it connects GitHub Pages to the domain.

IMPORTANT: UNZIP (EXTRACT) THE WHOLE FOLDER FIRST.
Do not open the pages from inside the zip, or the pictures will not show.
  Windows: right-click the zip > "Extract All…", then open the new folder.
  Android: use the Files app > tap the zip > "Extract".
Then double-click index.html to open the home page.

PAGES
  index.html         Home
  about.html         About us, motto, values, location
  programmes.html    ECDE, Primary, Junior Secondary (CBC learning areas)
  admissions.html    Admissions 2027, fees, steps, FAQ, enquiry form
  parents.html       Parents' Corner: 2027 calendar, CBE guide, uniform, fees
  student-life.html  Boarding, educational trips, sports, celebrations
  gallery.html       Photo gallery with filters and the 2027 posters
  contact.html       Phone numbers, WhatsApp, email, map, enquiry form
  privacy.html       Privacy Notice (Data Protection Act, 2019)
  media-consent.html Printable photo & media consent form for parents
  404.html           "Page not found" page (used by web hosts)

FOLDERS
  assets/css/style.css   All colours, fonts and layout
  assets/js/main.js      Menu, gallery, lightbox and enquiry form
  images/                Logo and photos (compressed, full size: used for banners and enlarged photos)
  images/thumbs/         Smaller copies used in the gallery and cards (faster on phones)

COMMON CHANGES
  WhatsApp number:  open assets/js/main.js and change
                    const WHATSAPP = '254729351421';
                    (use 254 followed by the number without the first 0)
  Replace a photo:  save the new photo with the SAME file name in images/ AND a
                    smaller copy (about 720 px wide) in images/thumbs/.
  2027 fee structure and payment accounts: parents.html (section "fees").
  2027 term dates: shown on parents.html (from the Ministry of Education calendar).
  Fees, dates, text: open the .html file in Notepad (or VS Code),
                    find the text, change it and save.
  Colours:          the top of assets/css/style.css (--maroon, --black, --navy).

PUTTING THE SITE ONLINE (free options)
  Netlify Drop:   go to app.netlify.com/drop and drag this whole folder in.
  GitHub Pages:   upload the folder contents to a repository and turn on Pages.
  cPanel hosting: upload the folder contents into public_html.
  Keep the folder structure exactly as it is.

CONTACT DETAILS ON THE SITE (from the 2027 posters)
  0729 351 421 · 0724 010 463 · 0711 873 523 · 0717 568 085
  petraschoolke@gmail.com · P.O. Box 137 - 50208, Sirisia
