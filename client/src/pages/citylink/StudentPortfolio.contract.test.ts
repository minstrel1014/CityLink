import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@/lib/supabaseClient", () => ({
  supabaseClient: {
    auth: { getUser: mocks.getUser },
    rpc: mocks.rpc,
  },
}));

import {
  COURSEMATE_PROFILE_UNAVAILABLE,
  getCurrentTermCoursemateProfile,
} from "@/lib/supabaseStage6";
import {
  isProfileUnavailable,
  toPortfolioView,
} from "@/lib/coursematePortfolio";

const approvedProfile = {
  profileId: "profile-1",
  displayName: "Avery Chan",
  major: "Information Systems",
  year: 2,
  bio: "Interested in building useful tools.",
  skills: ["Research", "React"],
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getUser.mockResolvedValue({
    data: { user: { id: "viewer" } },
    error: null,
  });
});

describe("coursemate portfolio contract", () => {
  it("keeps only the six approved fields even when the row carries more", () => {
    const view = toPortfolioView({
      ...approvedProfile,
      student_id: "s1234567",
      status: "open",
      email: "avery@my.cityu.edu.hk",
    } as never);

    expect(view).toEqual(approvedProfile);
    expect(Object.keys(view).sort()).toEqual([
      "bio",
      "displayName",
      "major",
      "profileId",
      "skills",
      "year",
    ]);
  });

  it("treats the unavailable sentinel as an empty portfolio, not a failure", () => {
    expect(
      isProfileUnavailable(new Error(COURSEMATE_PROFILE_UNAVAILABLE))
    ).toBe(true);
    expect(isProfileUnavailable(new Error("network down"))).toBe(false);
    expect(isProfileUnavailable(null)).toBe(false);
  });

  it("returns no record for a student outside the viewer's course", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });

    await expect(
      getCurrentTermCoursemateProfile("viewer", "course-1", "outsider")
    ).rejects.toThrow(COURSEMATE_PROFILE_UNAVAILABLE);
    expect(mocks.rpc).toHaveBeenCalledWith(
      "get_current_term_coursemate_profile",
      { p_course_id: "course-1", p_profile_id: "outsider" }
    );
  });

  it("ignores a response for a different profile id", async () => {
    mocks.rpc.mockResolvedValue({
      data: [
        {
          profile_id: "someone-else",
          display_name: "Someone Else",
          major: null,
          year: 1,
          bio: "",
          skills: [],
        },
      ],
      error: null,
    });

    await expect(
      getCurrentTermCoursemateProfile("viewer", "course-1", "outsider")
    ).rejects.toThrow(COURSEMATE_PROFILE_UNAVAILABLE);
  });
});
