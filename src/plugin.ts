import streamDeck, { action, SingletonAction, type WillAppearEvent } from "@elgato/streamdeck";
import { dateImage, millisecondsUntilMidnight } from "./date.ts";

@action({ UUID: "io.github.tedchamb.date.today" })
class Today extends SingletonAction {
  private midnight?: NodeJS.Timeout;

  override onWillAppear({ action }: WillAppearEvent) {
    this.refresh([action]);
  }

  override onWillDisappear() {
    if (this.actions.length === 0) {
      clearTimeout(this.midnight);
    }
  }

  refresh(actions = this.actions.toArray()) {
    clearTimeout(this.midnight);
    if (actions.length === 0) {
      return;
    }

    const now = new Date();
    this.midnight = setTimeout(() => this.refresh(), millisecondsUntilMidnight(now));

    const image = dateImage(now);
    for (const key of actions) {
      if (key.isKey()) {
        key.setImage(image).catch((error) => streamDeck.logger.error("Failed to display the date", error));
      }
    }
  }
}

const today = new Today();
streamDeck.actions.registerAction(today);
streamDeck.system.onSystemDidWakeUp(() => today.refresh());
streamDeck.connect();
