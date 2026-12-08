# A5
## Authors
Names: Leo Lei Su

Emails: llsu@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

I used Angular, Ionic, Ionic Storage and exifr.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

The app requires at least Node.js v24.15.0 and Ionic CLI. Run the following commands in the folder 'photo-sorter':

npm install
ionic serve

3. How long, in hours, did it take you to complete this assignment?

It took around 8 hours in total to complete this assignment.

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

I used Ionic Angular docs (https://ionicframework.com/docs/angular/overview), Ionic Storage (https://github.com/ionic-team/ionic-storage), exifr (EXIF reader) (https://github.com/MikeKovarik/exifr), and BigDataCloud free reverse geocoding API (https://www.bigdatacloud.com/).

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

I did not consult any classmates or other individuals.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

8.5/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 2/3 Advanced feature
- 1/2 Use of design/ accessibility principle (1 base + 1 bonus)
- .5/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

The app uses the Bricolage Grotesque font for the titles and headings, and the system font for body text. The color scheme uses a mix of dark grey, grey and white for the body, as well as deep navy and pale blue for accents, and a light orange for the signal. The photos and buttons are square, which when combined, replaces Ionic's default look.

### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

'App-header' is used on every page as the navigation bar, with page title and links to Photos and Places. 'app-photo-card', which shows the image, it's date and location, and a remove button, is used in both the Photos page and the Places page.

9. pages.

The Photos page is the page where the user can upload photos and sort them in location, date, or whether it has those metadata. The Places page groups photos that are within 10km of each other.

10. interactive feature(s).

Users can upload photos, sort them, or remove them with a button.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

The app features two advanced features, the first one being logged data. The photos, alongside their metadata, are stored using Ionic Storage on IndexedDB, so a user's page still retains the photo even after refreshing or closing the tab. The photos are also resized to 1200x maximum in order to conserve the storage used. Another advanced feature is using data from a public API, BigCloudData. This API is used to find and display the location names of where each photo is taken from their metadata, which contains only the coordinates. This way, people would know the approximate locations of where each photo was taken instead of only their coordinates, which wouldn't be helpful.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

One of the accessibility principles that the app supports is multiple devices. Since not everyone would use this app on a desktop device, and not every device has the same screen ratio, this app was made with all devices in mind. The app automatically adjusts itself based on the size of the screen, and changing how many photos are in each row. This way, people without a large screen, or with an older model phone, can also use it. This matters because people tend to take photos on their phones, so it would only make sense for this app to also work on the same device.


