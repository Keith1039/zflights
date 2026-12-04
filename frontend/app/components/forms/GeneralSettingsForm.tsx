
import { useForm } from "@tanstack/react-form";
import type {User} from "~/models/user";
import {convertOptions, convertStrArrToOptions} from "~/utils/utils";
import api from "~/axios/api"
import {toast} from "react-toastify";
import "react-toastify/dist/ReactToastify.css"
import {getAirlineCodesAsOptions} from "~/utils/airport";
import {generalSchema} from "~/components/forms/validation/schemas";
import FieldError from "~/components/forms/FieldError";
import AirportsMultiSelect from "~/components/forms/AirportsMultiSelect";
import CountryMultiSelect from "~/components/forms/CountryMultiSelect";


export default function GeneralSettingsForm({user, updateUser}: {user: User, updateUser:(user: User) => void}) {
    const { Field, handleSubmit } = useForm({
        defaultValues: {
            threshold: user.threshold,
            interestedCountries: convertStrArrToOptions(user.subscribed_countries),
            departureAirports: getAirlineCodesAsOptions(user.relevant_airports),
        },
        validators: { onChange: generalSchema},
        onSubmit: async ({ value }) => {
            const params = {
                threshold: value.threshold,
                subscribed_countries: convertOptions(value.interestedCountries),
                relevant_airports: convertOptions(value.departureAirports)
            }
            const res = await toast.promise(
                api.post("/settings/general/update", params),
                {
                    pending: "beginning update...",
                    success: "settings successfully updated!",
                    error: "update failed. Please try again later.",
                }
            )
            if (res.status === 200) {
                const updatedUser: User = {
                    ...user,
                }
                updatedUser.threshold = value.threshold;
                updatedUser.subscribed_countries = convertOptions(value.interestedCountries)
                updatedUser.relevant_airports = convertOptions(value.departureAirports)
                updateUser(updatedUser)
            } else {
                // toast or something
            }
        },
    });

    return (
        <form
            className="space-y-8"
            onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSubmit();
            }}
        >
            {/* Threshold */}
            <Field name="threshold">
                {(field) => (
                    <div>
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                    <svg
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.8}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"
                                        />
                                    </svg>
                                </div>

                                <div>
                                    <label
                                        htmlFor={field.name}
                                        className="block text-sm font-semibold text-white"
                                    >
                                        Deal Threshold
                                    </label>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Set your preferred discount threshold.
                                    </p>
                                </div>
                            </div>

                            <span className="shrink-0 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-sm font-bold text-indigo-300">
                                {field.state.value}%
                            </span>
                        </div>

                        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                            <input
                                id={field.name}
                                name={field.name}
                                type="range"
                                min={0}
                                max={100}
                                step={10}
                                value={Number(field.state.value)}
                                onChange={(e) =>
                                    field.handleChange(Number(e.target.value))
                                }
                                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-indigo-500"
                            />

                            <div className="mt-3 flex justify-between text-[10px] font-medium text-slate-500">
                                <span>0%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>
                )}
            </Field>

            <div className="border-t border-white/[0.08]" />

            {/* Interested Countries */}
            <Field name="interestedCountries">
                {(field) => (
                    <div>
                        <div className="mb-3 flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 12h18M12 3a15 15 0 010 18m0-18a15 15 0 000 18"
                                    />
                                </svg>
                            </div>

                            <div>
                                <label
                                    htmlFor={field.name}
                                    className="block text-sm font-semibold text-white"
                                >
                                    Interested Countries
                                </label>
                                <p className="mt-1 text-xs text-slate-400">
                                    Choose the destinations you'd love to visit.
                                </p>
                            </div>
                        </div>
                        <CountryMultiSelect
                            name={field.name}
                            value={field.state.value}
                            onChange={(selected) =>
                                field.handleChange([...selected])
                            }
                        />
                        <FieldError field={field}/>
                    </div>
                )}
            </Field>

            <div className="border-t border-white/[0.08]" />

            {/* Departure Airports */}
            <Field name="departureAirports">
                {(field) => (
                    <div>
                        <div className="mb-3 flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M2 16l20-5-8-4-3-5-2 1 2 5-7 2-2-2-2 1 3 7z"
                                    />
                                </svg>
                            </div>

                            <div>
                                <label
                                    htmlFor={field.name}
                                    className="block text-sm font-semibold text-white"
                                >
                                    Departure Airports
                                </label>
                                <p className="mt-1 text-xs text-slate-400">
                                    Choose your preferred departure locations.
                                </p>
                            </div>
                        </div>

                        <AirportsMultiSelect
                            name={field.name}
                            value={field.state.value}
                            onChange={(selected) => {
                                if (selected.length <= 3) {
                                    field.handleChange([...selected]);
                                }
                            }}
                        />
                        <FieldError field={field}/>

                        <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-xs text-slate-400">
                            <svg
                                className="h-4 w-4 shrink-0 text-indigo-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 11v5m0-8h.01"
                                />
                            </svg>
                            You can select up to 3 departure airports.
                            <span className="ml-auto shrink-0 font-semibold text-slate-300">
                                {field.state.value.length}/3
                            </span>
                        </div>
                    </div>
                )}
            </Field>

            {/* Footer */}
            <div className="flex flex-col-reverse gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                    Your preferences can be updated anytime.
                </p>

                <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:shadow-indigo-500/20 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 active:scale-[0.98]"
                >
                    Save Settings
                    <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 12h14m-7-7 7 7-7 7"
                        />
                    </svg>
                </button>
            </div>
        </form>
    );
}
