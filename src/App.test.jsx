import React from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

// Stands in for Pixabay: each request waits in `requests` until the test answers it.
let requests;

beforeEach(() => {
  requests = [];
  vi.stubGlobal("fetch", (url) => new Promise((resolve) => {
    requests.push({ url: new URL(url), resolve });
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const answer = (request, user) =>
  request.resolve(Response.json({
    hits: [{ id: 1, user, tags: "dog, animal", webformatURL: "data:,", views: 1, downloads: 2, likes: 3 }],
  }));

const search = (text) => {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
};

test("shows the pictures of a search", async () => {
  render(<App />);
  expect(requests[0].url.searchParams.get("q")).toBe("dogs");
  answer(requests[0], "Ann");
  await screen.findByText("Photo by Ann");

  search("cats");
  expect(requests[1].url.searchParams.get("q")).toBe("cats");
  answer(requests[1], "Bob");
  await screen.findByText("Photo by Bob");
  expect(screen.queryByText("Photo by Ann")).toBeNull();
});

test("sends the whole search text, special characters included", () => {
  render(<App />);
  for (const text of ["cats & dogs", "c#"]) {
    search(text);
    const { searchParams } = requests.at(-1).url;
    expect(searchParams.get("q")).toBe(text);
    expect(searchParams.get("image_type")).toBe("photo");
  }
});

test("says so when Pixabay refuses the first request, and a second try works", async () => {
  render(<App />);
  requests[0].resolve(new Response("[ERROR 429] Too Many Requests", { status: 429 }));
  await screen.findByText(/Could not load the images/);
  expect(screen.queryByText("Loading...")).toBeNull();

  search("dogs");
  answer(requests[1], "Bob");
  await screen.findByText("Photo by Bob");
  expect(screen.queryByText(/Could not load the images/)).toBeNull();
});

test("takes the old pictures away when a later search fails", async () => {
  render(<App />);
  answer(requests[0], "Ann");
  await screen.findByText("Photo by Ann");

  search("cats");
  requests[1].resolve(new Response("[ERROR 400] Invalid API key", { status: 400 }));
  await screen.findByText(/Could not load the images/);
  expect(screen.queryByText("Photo by Ann")).toBeNull();
});

test("shows Loading... during a new search", async () => {
  render(<App />);
  answer(requests[0], "Ann");
  await screen.findByText("Photo by Ann");

  search("cats");
  expect(screen.getByText("Loading...")).toBeTruthy();
});

test("ignores an older answer that comes in after a newer one", async () => {
  render(<App />);
  search("slow");
  search("fast");
  answer(requests[2], "Fast");
  await screen.findByText("Photo by Fast");
  answer(requests[1], "Slow");
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.getByText("Photo by Fast")).toBeTruthy();
  expect(screen.queryByText("Photo by Slow")).toBeNull();
});

test("gives the search field a name and each picture its tags as alt text", async () => {
  render(<App />);
  expect(screen.getByRole("textbox", { name: "Search images" })).toBeTruthy();
  answer(requests[0], "Ann");
  expect(await screen.findByRole("img", { name: "dog, animal" })).toBeTruthy();
});

test("shows the tags without a space after the #", async () => {
  render(<App />);
  answer(requests[0], "Ann");
  expect((await screen.findByText(/animal/)).textContent).toBe("#animal");
});
