import { Icon, type ThemeSiteViewModel } from "@openrin/theme-sdk";
import { Eye, EyeOff, Lock } from "lucide";
import type { QixidiLabels } from "../labels.ts";

interface Props {
  slug: string;
  passwordHint?: string | null;
  site: ThemeSiteViewModel;
  labels: QixidiLabels;
}

export function QixidiEntryLockCard({ slug, passwordHint, site, labels }: Props) {
  return (
    <div
      class="qx-entry-lock"
      data-rin-island="entry-unlock"
      data-hydrate="load"
      data-slug={slug}
      data-locale={site.locale}
    >
      <div class="qx-entry-lock-icon" aria-hidden="true">
        <Icon icon={Lock} size={20} />
      </div>
      <h2 class="qx-entry-lock-title">{labels.protectedTitle}</h2>
      <p class="qx-entry-lock-desc">{labels.protectedDesc}</p>
      {passwordHint ? (
        <p class="qx-entry-lock-hint">
          <span>{labels.passwordHintLabel}：</span>
          <span>{passwordHint}</span>
        </p>
      ) : null}
      <form class="rin-entry-unlock-form qx-entry-lock-form" data-rin-unlock-form="">
        <div class="qx-entry-lock-field">
          <input
            type="password"
            class="qx-entry-lock-input"
            data-rin-unlock-input=""
            autocomplete="current-password"
            placeholder={labels.passwordPlaceholder}
            aria-label={labels.passwordPlaceholder}
            required
          />
          <button
            type="button"
            class="qx-entry-lock-toggle"
            data-rin-unlock-toggle=""
            data-show-label={labels.showPassword}
            data-hide-label={labels.hidePassword}
            aria-label={labels.showPassword}
            aria-pressed="false"
          >
            <span class="qx-entry-lock-eye-show" aria-hidden="true">
              <Icon icon={Eye} size={17} />
            </span>
            <span class="qx-entry-lock-eye-hide" aria-hidden="true">
              <Icon icon={EyeOff} size={17} />
            </span>
          </button>
        </div>
        <button type="submit" class="qx-entry-lock-btn">{labels.unlockButton}</button>
      </form>
      <p class="qx-entry-lock-error" data-rin-unlock-error="" role="alert" hidden />
    </div>
  );
}
