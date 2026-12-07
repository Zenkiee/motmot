GEIA WEBSITE REBUILD
====================

WHAT'S INSIDE
-------------
- index.html: the website itself
- content.js: the letters, flower cards, photo captions and image paths
- images/: put your own photos and flower pictures here

HOW TO PERSONALIZE
------------------
1. Open content.js in a text editor.
2. Replace the sample letter titles, previews and body text with your own letters.
3. Add or change flower entries. For a flower photo, add an image file to images/
   and set image: "images/your-flower.jpg". You can remove the symbol field.
4. Add your photos to images/ and set each photo's image path, for example:
   { image: "images/geia-at-the-beach.jpg", caption: "that afternoon" }
5. To add more letters, flowers or photos, copy one existing object and edit it.
   Keep commas between objects.
6. Save the file and refresh the page.

DEPLOY
------
This is a static website. No framework, package install, or build command is needed.
Upload index.html, content.js, and the images folder together to your static host.
Keep the folder structure intact. index.html must be at the published root.

NOTE
----
The website does not upload or store photos through a form. You add image files to
the images folder and reference them in content.js. This makes the site deployable
on ordinary static hosting.
