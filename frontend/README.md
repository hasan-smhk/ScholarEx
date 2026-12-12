# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

## Sharing a demo

The frontend sends API requests to the same origin under `/api`. While running
with `npm start`, the development server forwards those requests to the backend
at `http://localhost:4000`.

1. Start the backend in one terminal:

   ```sh
   cd backend
   npm run dev
   ```

2. Start the frontend in another terminal:

   ```sh
   cd frontend
   npm start
   ```

3. Use your preferred tunnel to expose only `http://localhost:3000`, then share
   the tunnel's public URL. Keep port `4000` private; frontend API requests
   will be forwarded to the backend by the development server.

This proxy is for local demos using the development server. Production hosting
must separately route `/api` requests to the backend. Set `FRONTEND_URL` in
`backend/.env` to the public frontend URL if password-reset links should use
the shared demo address.

## Olympiads module

Open `/olympiads` to try the student journey: grade selection, registration,
grade-banded eligibility questions, subject selection, individual demo
registrations, Olympiad and self-assessment tests, and certificate
viewing/printing. The free eligibility test has 25 questions across Mental
Maths, Simple Maths, and aptitude, with 30 seconds per question. Each subject
Olympiad has 50 questions and a 20-minute limit. After the paid Olympiads are
complete, students take one 60-question self-assessment sectioned into Maths,
English, and Science (20 questions each); a score of 48/60 is required to pass.
Registration email is optional, and the City dropdown includes an Others
choice. Progress is saved in browser local storage. Demo checkout records a
₹200 registration per selected subject locally; it does not collect or verify
a payment. The certificate preview can be printed or saved as PDF from the
browser's print dialog.

## Skill Development course catalog

Open `/courses` (or `/skills/catalog`) to review the five course pathways:
Skill Development, Career Counseling, Operational Excellence, Basic Computer
Applications, and Advanced Excel. Each listing shows a short description and a
brief outline. The catalog is informational; enrollment and learner progress
are not connected to course delivery yet.

The Courses navbar menu also opens the CBSE, ICSE, and Karnataka State Board
pages at `/courses/cbse`, `/courses/icse`, and `/courses/state`. These pages
include class-by-class subject outlines and featured courses.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
