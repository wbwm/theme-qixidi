import type { QixidiLabels } from "../labels.ts";

interface Props {
  momentId: number;
  labels: QixidiLabels;
}

/** Moment comments block backed by the wbwm/plugin-moment-comments API. */
export function QixidiMomentComments({ momentId, labels }: Props) {
  return (
    <section
      class="qx-mc"
      data-qx-moment-comments=""
      data-moment-id={String(momentId)}
      data-label-comments={labels.mcComments}
      data-label-empty={labels.mcEmpty}
      data-label-pending={labels.mcPending}
      data-label-sent={labels.mcSent}
      data-label-failed={labels.mcFailed}
      aria-label={labels.mcComments}
    >
      <div class="qx-mc-head">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span data-qx-mc-count="">{labels.mcComments}</span>
      </div>
      <ul class="qx-mc-list" data-qx-mc-list="" />
      <form class="qx-mc-form" data-qx-mc-form="" novalidate>
        <div class="qx-mc-fields">
          <input
            type="text"
            name="guestName"
            maxlength="40"
            autocomplete="nickname"
            placeholder={labels.mcName}
            aria-label={labels.mcName}
            required
          />
          <input
            type="email"
            name="guestEmail"
            maxlength="120"
            autocomplete="email"
            placeholder={labels.mcEmail}
            aria-label={labels.mcEmail}
          />
          <input
            type="url"
            name="guestWebsite"
            maxlength="200"
            autocomplete="url"
            placeholder={labels.mcWebsite}
            aria-label={labels.mcWebsite}
          />
        </div>
        <div class="qx-mc-compose">
          <textarea
            name="content"
            rows="3"
            maxlength="2000"
            placeholder={labels.mcPlaceholder}
            aria-label={labels.mcPlaceholder}
            required
          />
          <button type="submit" class="qx-btn qx-btn-primary qx-mc-submit" data-qx-mc-submit="">
            {labels.mcSubmit}
          </button>
        </div>
        <p class="qx-mc-status" data-qx-mc-status="" aria-live="polite" />
      </form>
    </section>
  );
}
