import type {Deal} from "~/models/Deal";

type Props = {
    userAirports: string[];
    deal: Deal
    close: ()  => void,
}
export default function AirportWarning({userAirports, deal, close}: Props) {
    const continueClasses =
        "cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2";

    const closeClasses =
        "cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2";

    const arrow = (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                clipRule="evenodd"
            />
        </svg>
    );

    const xIcon = (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
    );

    return (
        <div
            role="alertdialog"
            aria-labelledby="warning-card-header"
            className={`w-full max-w-md overflow-hidden rounded-xl border border-amber-300 bg-white shadow-lg`}
            data-testid="airport-warning"
        >
            {/* Header */}
            <div className="flex items-start gap-3 border-b border-amber-200 bg-amber-50 px-5 py-4">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="mt-0.5 h-6 w-6 shrink-0 text-amber-500"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M9.4 2.9c1.05-1.8 3.65-1.8 4.7 0l8.2 14.2c1.05 1.8-.25 4.05-2.35 4.05H3.55c-2.1 0-3.4-2.25-2.35-4.05L9.4 2.9zM12 8.25a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V9A.75.75 0 0112 8.25zm0 8.25a1 1 0 100-2 1 1 0 000 2z"
                        clipRule="evenodd"
                    />
                </svg>
                <h2
                    id="warning-card-header"
                    className="text-base font-semibold text-amber-900"
                >
                    Warning: Departure Airport Mismatch
                </h2>
            </div>

            {/* Body */}
            <div className="px-5 py-4 text-sm leading-relaxed text-gray-700">
                Departure Airport with code '{deal.departure_airport_code}' is not part of the list of your chosen departure airports: {`[${userAirports.toString()}]`}.
                Would you like to proceed anyways?
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50 px-5 py-3 sm:flex-row sm:justify-end">
                    <button
                        type="button" onClick={close} className={closeClasses}>
                        {xIcon}
                        close
                    </button>
                <a
                    href={deal.flight_link}
                   target="_blank"
                   rel="noopener noreferrer"
                >
                    <button type="button" onClick={close} className={continueClasses}>
                        Proceed
                        {arrow}
                    </button>
                </a>
                )
            </div>
        </div>
    );
}