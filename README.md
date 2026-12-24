# React Image Gallery

Powered by Vite, I created a searchable image gallery using the Pixabay API. Styling was done using Tailwind. 

# Very cool! How do I get this up and running on my end?
![how to use](https://media.giphy.com/media/3oriO13KTkzPwTykp2/giphy-downsized.gif)

Just clone this repo (you need Node 20.19+ or 22.12+)

`cd` into the cloned folder

run `npm install` for the dependencies

create a file `.env` in that folder with your own [Pixabay API key](https://pixabay.com/api/docs/): `VITE_PIXABAY_API_KEY=your-key`

(the key ends up in the built page, so anyone who visits a hosted copy can read it)

and then `npm start` to boot up local server at http://localhost:5173

`npm test` runs the tests (Node 22.12+)
