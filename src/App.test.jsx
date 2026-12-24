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
