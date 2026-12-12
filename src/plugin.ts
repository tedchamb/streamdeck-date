import streamDeck, {
  action, SingletonAction, type Action, type DidReceiveSettingsEvent, type WillAppearEvent,
} from "@elgato/streamdeck";
import { dateImage, millisecondsUntilMidnight, resolveStyles, type DateSettings } from "./date.ts";

@action({ UUID: "io.github.tedchamb.date.today" })
class Today extends SingletonAction<DateSettings> {
  private midnight?: NodeJS.Timeout;

  override onWillAppear({ action }: WillAppearEvent<DateSettings>) {
    this.refresh([action]);
  }

  override onDidReceiveSettings({ action }: DidReceiveSettingsEvent<DateSettings>) {
    this.render(action, new Date());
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

    for (const key of actions) {
      this.render(key, now);
    }
  }

  private render(key: Action<DateSettings>, now: Date) {
    if (key.isKey()) {
      key.getSettings()
        .then((settings) => {
          const styles = resolveStyles(settings, (warning) => streamDeck.logger.warn(warning));
          return key.setImage(dateImage(now, styles));
        })
        .catch((error) => streamDeck.logger.error("Failed to display the date", error));
    }
  }
}

const today = new Today();
streamDeck.actions.registerAction(today);
streamDeck.system.onSystemDidWakeUp(() => today.refresh());
streamDeck.connect();
