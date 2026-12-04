import z from "zod";
import type {Option} from "~/models/Option";

const zOption = z.object({
    label: z.string(),
    value: z.string(),
}) satisfies z.ZodType<Option>

export const generalSchema = z.object({
    threshold: z.number().min(0, "minimum is 0").max(100, "max is 100"),
    interestedCountries: z.array(zOption).min(1, "please chose at least 1 country"),
    departureAirports: z.array(zOption).min(1, "please chose at least 1 departure airport").max(3, "you can only select up to 3 departure airports"),
})