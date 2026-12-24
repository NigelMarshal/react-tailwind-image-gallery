import React, { useState, useEffect } from "react";
import ImageCard from "./components/ImageCard";
import ImageSearch from "./components/ImageSearch";

function App() {
  const [images, setImages] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading", "done" or "failed"
  // An object, so that searching the same word again after a failure sends a new request
  const [search, setSearch] = useState({ term: "dogs" });

  useEffect(() => {
    let isOutdated = false; // true once a newer search has started
    setStatus("loading");
    fetch(
      `https://pixabay.com/api/?key=${import.meta.env.VITE_PIXABAY_API_KEY}&q=${encodeURIComponent(search.term)}&image_type=photo&pretty=true`
    )
      .then((res) => {
        if (!res.ok) throw new Error(`Pixabay answered ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (isOutdated) return;
        setImages(data.hits);
        setStatus("done");
      })
      .catch((err) => {
        if (isOutdated) return;
        console.log(err);
        setStatus("failed");
      });
    return () => {
      isOutdated = true;
    };
  }, [search]);

  return (
    <div className="container mx-auto">
      <ImageSearch searchText={(text) => setSearch({ term: text })} />
      <p className="text-center text-sm text-gray-600 mb-4">
        Images from{" "}
        <a href="https://pixabay.com/" className="text-indigo-700 underline">Pixabay</a>
      </p>
      {status === "done" && images.length === 0 && <h1 className="text-5xl text-center mx-auto mt-32">
        No images found! :(
      </h1>}

      {status === "failed" && <h1 className="text-5xl text-center mx-auto mt-32">
        Could not load the images. Please try again.
      </h1>}

      {status === "loading" && <h1 className="text-6xl text-center mx-auto mt-32">
        Loading...
      </h1>}

      {status === "done" && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}
      </div>}
    </div>
  );
}

export default App;
