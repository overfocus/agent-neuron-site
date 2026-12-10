import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Shared "built by KFTCDA" footer credit.
 *
 * CANONICAL SOURCE: this file lives in the kftcda.com repo (Kevin, 2026-12-06; it was portfolio's until then) and is
 * copied verbatim, with `public/kftcda/avatar-128.png`, into every site KFTCDA builds and into kevinferron.com.
 * Change it here first, then re-copy: kftcda's docs/SITE_CREDIT.md and docs/shared-files.json (`npm run check:siblings`).
 *
 * The look is kftcda.com's header (Kevin, 2026-12-06): the round avatar with its green ring, "Kevin Ferron" over
 * "Tech Consultancy & Digital Agency" in mono capitals, then the tagline "Sites built for 2027".
 *
 * Design notes:
 *  - Server component. No client JS: the hover states are pure CSS so this
 *    costs nothing on sites that are otherwise fully static.
 *  - Colors come from `currentColor` + opacity rather than theme tokens, so the
 *    block inherits whatever the surrounding footer uses. That is what lets one
 *    file sit correctly on a light footer (drolafkroneman), a forest-green one
 *    (jferronauthor) and near-black ones (rt, kevinferron.com) without a
 *    per-site variant. The avatar is a dark disc, so it reads on all of them;
 *    its green ring is the brand's #39ff00.
 *
 * SEO notes:
 *  - The link is dofollow with *branded* anchor text. Google's link-spam
 *    guidance targets keyword-rich site-wide footer links; a plain business
 *    name is ordinary attribution. Do not change the anchor to a keyword
 *    phrase ("michigan web design" etc.) — that is the pattern that gets
 *    site-wide credit links discounted.
 *  - `relation="built-by"` also emits a WebSite node whose `creator` points at
 *    the KFTCDA organization's @id on kftcda.com. That is the part that
 *    actually builds the entity association; the href alone does not.
 */

const KFTCDA_URL = "https://kftcda.com";
const KFTCDA_NAME = "Kevin Ferron Tech Consultancy & Digital Agency";
/** Must stay in sync with the ProfessionalService @id on the kftcda.com home page. */
const KFTCDA_ID = "https://kftcda.com/#organization";
const KFTCDA_TAGLINE = "Sites built for 2027";
/**
 * The referral program's page on kftcda.com (FirstPromoter; kftcda's data/referrals.ts). The credit links it with
 * `?from=credit-<host>` so kftcda.com's analytics (HeyCatch `referral_join_click`) show which site recruited a
 * referrer. No numbers here on purpose: the commission lives in kftcda's data and can change without
 * re-copying this file to every site. nofollow: it is a program invitation, not attribution.
 */
const KFTCDA_REFERRAL_URL = "https://kftcda.com/partners";
const KFTCDA_REFERRAL_LINE = "Know a business that needs a website? Refer them and earn a commission";

/** `credit-<host>` from the site's origin ("https://www.jferronauthor.com" → "credit-jferronauthor-com"). */
function referralTag(origin: string | undefined, isSelf: boolean): string {
  if (isSelf) return "credit-kevinferron-com";
  if (!origin) return "credit";
  try {
    const host = new URL(origin).hostname.replace(/^www\./, "");
    return `credit-${host.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`.slice(0, 40);
  } catch {
    return "credit";
  }
}

export interface SiteCreditProps {
  /**
   * "built-by" — the site was built by KFTCDA (external link + creator JSON-LD).
   * "self"     — this *is* kevinferron.com, so the credit becomes a plain
   *              link to KFTCDA's own site and emits no JSON-LD (the site
   *              already declares its own WebSite node, and an entity cannot
   *              meaningfully be its own creator).
   */
  relation?: "built-by" | "self";
  /**
   * Canonical origin of the host site, e.g. "https://jferronauthor.com".
   * Required for the creator JSON-LD; omit it to render the link only.
   * Ignored when `relation="self"`.
   */
  siteUrl?: string;
  /** Host site name for the WebSite node. Optional. */
  siteName?: string;
  /** Drop the tagline where vertical space is tight. */
  compact?: boolean;
  /** The `from` tag on the referral-program link; default `credit-<host of siteUrl>`. */
  referralFrom?: string;
  /** Hide the referral-program line. */
  hideReferral?: boolean;
  className?: string;
}

export default function SiteCredit({
  relation = "built-by",
  siteUrl,
  siteName,
  compact = false,
  referralFrom,
  hideReferral = false,
  className,
}: SiteCreditProps) {
  const isSelf = relation === "self";
  const origin = siteUrl?.replace(/\/+$/, "");

  const jsonLd =
    !isSelf && origin
      ? {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${origin}/#website`,
          url: origin,
          ...(siteName ? { name: siteName } : {}),
          creator: {
            "@type": "ProfessionalService",
            "@id": KFTCDA_ID,
            name: KFTCDA_NAME,
            url: KFTCDA_URL,
          },
        }
      : null;

  const inner = (
    <>
      <Image
        src="/kftcda/avatar-128.png"
        alt=""
        aria-hidden
        width={44}
        height={44}
        loading="lazy"
        className="h-11 w-11 shrink-0 rounded-full shadow-[0_0_0_1.5px_#39ff00,0_0_10px_rgb(57_255_0/0.35)]"
      />
      <span className="flex min-w-0 flex-col leading-tight">
        {!isSelf && <span className="mb-1 text-xs opacity-60">Site built and looked after by</span>}
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] opacity-90 transition-opacity group-hover:opacity-100">
          Kevin Ferron
          <span aria-hidden className="ml-1.5 inline-block opacity-60 transition-transform group-hover:translate-x-0.5">
            &rarr;
          </span>
        </span>
        <span className="font-mono text-[10px] uppercase leading-[1.4] tracking-[0.12em] opacity-60">
          Tech Consultancy &amp; Digital Agency
        </span>
        {!compact && <span className="mt-1 text-xs font-semibold opacity-80">{KFTCDA_TAGLINE}</span>}
      </span>
    </>
  );

  const linkClass =
    "group inline-flex items-center gap-3 rounded-lg py-1 text-left no-underline";

  return (
    <div className={cn("w-full", className)}>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}

      <div aria-hidden className="h-px w-full bg-current opacity-10" />

      <div className="pt-5">
        {isSelf ? (
          <Link href={KFTCDA_URL} className={linkClass}>
            {inner}
          </Link>
        ) : (
          <a
            href={KFTCDA_URL}
            target="_blank"
            rel="noopener"
            className={linkClass}
          >
            {inner}
          </a>
        )}
        {!hideReferral && (
          <a
            href={`${KFTCDA_REFERRAL_URL}?from=${encodeURIComponent(referralFrom ?? referralTag(origin, isSelf))}`}
            target="_blank"
            rel="noopener nofollow"
            className="mt-2 block text-xs no-underline opacity-60 transition-opacity hover:opacity-90 hover:underline"
          >
            {KFTCDA_REFERRAL_LINE}
            <span aria-hidden className="ml-1">&rarr;</span>
          </a>
        )}
      </div>
    </div>
  );
}
