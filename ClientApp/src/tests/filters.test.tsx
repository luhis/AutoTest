import { h } from "preact";
import { fireEvent, render, screen } from "@testing-library/preact";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { Route, Router } from "preact-router";

import Results from "../routes/results";
import LiveRuns from "../routes/liveRuns";
import { rootReducer } from "../store";

jest.mock("../signalR/eventHub", () => ({ useConnection: () => undefined }));
jest.mock("../store/event/actions", () => ({
  GetEventsIfRequired: () => () => undefined,
  GetNotifications: () => () => undefined,
}));
jest.mock("../store/clubs/actions", () => ({
  GetClubsIfRequired: () => () => undefined,
}));
jest.mock("../api/results", () => ({
  getResults: () =>
    Promise.resolve({
      tag: "Loaded",
      value: [{ class: "A & B+", entrantTimes: [] }],
    }),
}));

const renderPage = (url: string) => {
  window.history.replaceState(null, "", url);
  const store = configureStore({ reducer: rootReducer });
  render(
    <Provider store={store}>
      <Router>
        <Route path="/results/:eventId/:params?" component={Results} />
        <Route path="/liveRuns/:eventId/:params?" component={LiveRuns} />
      </Router>
    </Provider>,
  );
};

describe("Event filters", () => {
  beforeAll(() => {
    // eslint-disable-next-line functional/immutable-data -- jsdom lacks the Notification API used by Results.
    Object.defineProperty(window, "Notification", {
      value: { permission: "granted" },
      configurable: true,
    });
  });

  afterAll(() => {
    Reflect.deleteProperty(window, "Notification");
  });

  test("selecting and clearing a class replaces only the filter in the current URL", async () => {
    const initialLength = window.history.length;
    renderPage("/results/7?view=times#table");
    const option = await screen.findByText("A & B+");
    expect(window.location.search).toBe("?view=times");

    expect(fireEvent.click(option)).toBe(false);
    expect(screen.getByText("Class Filter: A & B+")).toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("classFilter")).toBe(
      "A & B+",
    );

    expect(fireEvent.click(screen.getByText("All"))).toBe(false);
    expect(window.location.search).toBe("?view=times");
    expect(window.location.hash).toBe("#table");
    expect(window.history.length).toBe(initialLength);
  });

  test("toggling a class uses the selection restored by the browser", async () => {
    renderPage("/results/7?classFilter=A");
    const option = await screen.findByText("A & B+");

    window.history.replaceState(null, "", "/results/7?classFilter=B,C");
    fireEvent(window, new PopStateEvent("popstate"));
    fireEvent.click(option);
    expect(screen.getByText("Class Filter: B, C, A & B+")).toBeInTheDocument();

    fireEvent.click(option);
    expect(screen.getByText("Class Filter: B, C")).toBeInTheDocument();
  });

  test("live runs follow browser navigation without adding history entries", () => {
    const initialLength = window.history.length;
    renderPage("/liveRuns/7?testFilter=2,1");
    expect(screen.getByText("Test Filter: 1, 2")).toBeInTheDocument();

    window.history.replaceState(null, "", "/liveRuns/7?testFilter=3");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(screen.getByText("Test Filter: 3")).toBeInTheDocument();

    expect(fireEvent.click(screen.getByText("All"))).toBe(false);
    expect(window.location.search).toBe("");
    expect(window.history.length).toBe(initialLength);
  });
});
