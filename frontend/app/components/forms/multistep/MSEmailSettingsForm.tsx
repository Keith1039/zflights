import { useForm } from "@tanstack/react-form";
import {BatchEmailOpts, type CustomOption} from "~/models/Option";
import type { Back, Next } from "@formity/react";
import type {FormStatus} from "~/models/status";
import BatchEmailSingleSelect from "~/components/forms/BatchEmailSingleSelect";

type Values = {
    subscribed: boolean,
    batch_type: CustomOption<BatchEmailOpts>,
}
interface Props {
    defaultValues: Values;
    back: Back<Values>;
    next: Next<Values>;
    status: FormStatus;
}

export default function MSEmailSettingsForm({ defaultValues, back, next, status }: Props) {
    const { state, Field, Subscribe, handleSubmit } = useForm({
        defaultValues,
        onSubmit: async ({ value }) => next(value),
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
            {/* Email Notifications */}
            <Field name="subscribed">
                {(field) => (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.8}
                                >
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="m3 7 9 6 9-6" />
                                </svg>
                            </div>

                            <div>
                                <label
                                    htmlFor={field.name}
                                    className="block text-sm font-semibold text-white"
                                >
                                    Email Notifications
                                </label>
                                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                    Receive flight deals and important updates
                                    directly in your inbox.
                                </p>
                            </div>
                        </div>

                        {/* Toggle */}
                        <button
                            id={field.name}
                            type="button"
                            role="switch"
                            aria-checked={field.state.value}
                            onClick={() =>
                                field.handleChange(!field.state.value)
                            }
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 ${
                                field.state.value
                                    ? "bg-indigo-500"
                                    : "bg-slate-700"
                            }`}
                        >
                            <span
                                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    field.state.value
                                        ? "translate-x-5"
                                        : "translate-x-0"
                                }`}
                            />
                        </button>
                    </div>
                )}
            </Field>

            {/* Email Frequency */}
            <Subscribe selector={(state) => state.values.subscribed}>
                {(subscribed) => (
                    <Field name="batch_type">
                        {(field) => {
                            return (
                                <div
                                    className={`transition-opacity duration-200 ${
                                        !subscribed
                                            ? "pointer-events-none opacity-40"
                                            : ""
                                    }`}
                                >
                                    <div className="mb-3">
                                        <label
                                            htmlFor={field.name}
                                            className="block text-sm font-semibold text-white"
                                        >
                                            Email Frequency
                                        </label>
                                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                            Choose how often you'd like to receive
                                            flight deal notifications.
                                        </p>
                                    </div>
                                    <BatchEmailSingleSelect
                                        name={field.name}
                                        value={field.state.value}
                                        disabled={!subscribed}
                                        onChange={(selected) => {
                                            if (selected) {
                                                field.handleChange(selected);
                                            }
                                        }}
                                    />
                                    <p className="mt-2 text-[11px] text-slate-500">
                                        You can change your notification frequency
                                        anytime.
                                    </p>
                                </div>
                            );
                        }}
                    </Field>
                )

                }
            </Subscribe>

            {/* Submit */}
            <div className="flex flex-row gap-10 justify-center border-t border-white/[0.08] pt-6">
                <button
                    type="submit"
                    className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:shadow-indigo-500/20 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 active:scale-[0.98]"
                    disabled={status.submitting}
                    onClick={() => {back(state.values)}}
                >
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
                            d="M19 12H5m7 7-7-7 7-7"
                        />
                    </svg>
                    Back
                </button>
                <button
                    type="submit"
                    className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500 hover:shadow-indigo-500/20 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 active:scale-[0.98]"
                    disabled={status.submitting}
                >
                    {status.submitting ? "Submitting..." : "Submit"}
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