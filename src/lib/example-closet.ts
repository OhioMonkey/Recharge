import { estimateSampleCloset, type SampleClosetEstimate } from "@/lib/sample-school";

/** Landing-page closet. Same seeds and demo rules as the sample school, with no clock. */
export function exampleCloset(): SampleClosetEstimate {
  return estimateSampleCloset();
}
