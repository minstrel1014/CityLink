import {
  COURSEMATE_PROFILE_UNAVAILABLE,
  type CoursemateProfile,
} from "@/lib/supabaseStage6";

/**
 * The approved coursemate portfolio contract: display name, major, year, bio and
 * skills, keyed by profile id. Student ID and account status are outside it.
 *
 * The view model copies the approved fields explicitly instead of spreading the
 * server row, so a response that later carries extra columns cannot reach a
 * peer view through this path.
 */
export type PortfolioView = {
  profileId: string;
  displayName: string;
  major: string | null;
  year: number;
  bio: string;
  skills: string[];
};

export function toPortfolioView(profile: CoursemateProfile): PortfolioView {
  return {
    profileId: profile.profileId,
    displayName: profile.displayName,
    major: profile.major,
    year: profile.year,
    bio: profile.bio,
    skills: profile.skills,
  };
}

/** The narrow RPC answered, but the requested profile is not in this course. */
export function isProfileUnavailable(reason: unknown) {
  return (
    reason instanceof Error && reason.message === COURSEMATE_PROFILE_UNAVAILABLE
  );
}
