import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#E6DFD3] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="font-editorial text-lg font-bold text-zinc-900">
              College Confessions
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              A student-centered campus space for anonymous-to-public confessions
              (moderated before publishing) and upcoming college events.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-zinc-700 hover:text-indigo-800">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/confessions"
                  className="text-zinc-700 hover:text-indigo-800"
                >
                  Public Confessions &amp; Submit
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="text-zinc-700 hover:text-indigo-800"
                >
                  College Events
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-zinc-700 hover:text-indigo-800"
                >
                  About, Review Process &amp; Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-zinc-700 hover:text-indigo-800"
                >
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Safety &amp; Transparency
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              This website is <strong>not an emergency service</strong>. For
              urgent help, contact campus security, local emergency responders, or
              a campus counseling helpline directly.
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              Built with 100% free &amp; open-source web tools.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#E6DFD3] pt-6 text-sm text-zinc-600 sm:flex-row">
          <p className="font-semibold text-zinc-900">
            Developed by Power Pavan
          </p>
          <p className="text-xs text-zinc-500">
            Admin-moderated &bull; Submitter identities stay private
          </p>
        </div>
      </div>
    </footer>
  );
}
