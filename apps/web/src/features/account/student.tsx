import { redirect } from "next/navigation";
import { language, meta } from "@/config/locale";
import { PageContainer } from "@/components/layout/page";
import {
  Card,
  Input,
  Label,
  Select,
  Checkbox,
  Alert,
  Progress,
} from "@/components/ui/base";
import { targetExams } from "@/features/exams/repository";
import { account } from "./access";
import { messages } from "./messages";
import { AccountForm } from "./form";
type Screen = "profile" | "settings" | "onboarding";
export async function studentMeta(screen: Screen) {
  const { t, locale } = await language();
  return meta(
    screen === "onboarding" ? messages(locale).basics : t[screen],
    t.profile,
    true,
  );
}
export async function StudentPage({
  screen,
  next,
  saved,
}: {
  screen: Screen;
  next: string;
  saved: boolean;
}) {
  const { locale, t } = await language(),
    m = messages(locale);
  const { user, profile, db } = await account("/" + screen);
  const setup = screen === "onboarding";
  if (setup && profile?.onboarding_completed_at) redirect("/dashboard");
  const step = profile?.onboarding_step ?? 1;
  const op = setup
    ? step === 1
      ? "basic"
      : step === 2
        ? "targets"
        : "finish"
    : "settings";
  const targets =
    op === "targets" || screen === "settings" ? await targetExams(db) : [];
  const title = setup ? [m.basics, m.choose, m.ready][step - 1] : t[screen];
  return (
    <PageContainer>
      <div className="mx-auto max-w-xl space-y-6">
        {setup && (
          <>
            <p className="text-sm font-semibold text-[var(--primary)]">
              {m.access} · {step} / 3
            </p>
            <Progress label={title} value={(step / 3) * 100} />
          </>
        )}
        <h1 className="text-3xl">{title}</h1>
        {!profile || !targets ? (
          <Alert>
            {m.failed}{" "}
            <a className="underline" href={"/" + screen}>
              {t[screen === "onboarding" ? "profile" : screen]}
            </a>
          </Alert>
        ) : screen === "profile" ? (
          <Card>
            <div className="flex items-center gap-4">
              <span
                className="primary grid size-14 shrink-0 place-items-center rounded-full text-xl"
                aria-hidden
              >
                {Array.from(
                  profile.display_name ||
                    profile.full_name ||
                    user.email ||
                    "?",
                )[0].toUpperCase()}
              </span>
              <div>
                <h2>
                  {profile.display_name || profile.full_name || t.profile}
                </h2>
                <p className="secondary">{user.email}</p>
              </div>
            </div>
            <dl className="my-6 grid gap-4 border-t pt-5">
              {[
                [m.name, profile.full_name],
                [t.language, profile.locale === "or-IN" ? "ଓଡ଼ିଆ" : "English"],
                [
                  m.joined,
                  new Date(profile.created_at).toLocaleDateString(locale, {
                    dateStyle: "long",
                    timeZone: "UTC",
                  }),
                ],
              ].map(([key, value]) => (
                <div key={key}>
                  <dt className="caption">{key}</dt>
                  <dd>{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <a href="/settings" className="btn primary">
              {t.settings}
            </a>
          </Card>
        ) : (
          <Card>
            {saved && (
              <p className="mb-3 font-medium" role="status">
                {m.saved}
              </p>
            )}
            <AccountForm locale={locale} operation={op} next={next}>
              {op === "settings" && (
                <div>
                  <Label htmlFor="name">{m.name}</Label>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    defaultValue={profile.full_name ?? ""}
                    maxLength={100}
                  />
                </div>
              )}
              {(op === "basic" || op === "settings") && (
                <>
                  <div>
                    <Label htmlFor="display">{m.display}</Label>
                    <Input
                      id="display"
                      name="display"
                      defaultValue={profile.display_name ?? ""}
                      maxLength={80}
                    />
                  </div>
                  <div>
                    <Label htmlFor="locale">{t.language}</Label>
                    <Select
                      id="locale"
                      name="locale"
                      defaultValue={profile.locale}
                    >
                      <option value="en-IN">English</option>
                      <option value="or-IN">ଓଡ଼ିଆ</option>
                    </Select>
                  </div>
                </>
              )}
              {(op === "targets" || op === "settings") && (
                <fieldset className="min-w-0 py-3">
                  {!setup && (
                    <legend className="font-semibold">{m.choose}</legend>
                  )}
                  {targets.length ? (
                    targets.map((target) => (
                      <Label key={target.id}>
                        <Checkbox
                          name="target"
                          value={target.id}
                          defaultChecked={target.selected}
                        />
                        {locale === "or-IN"
                          ? target.family_or
                          : target.family_en}{" "}
                        · {target.title}
                      </Label>
                    ))
                  ) : (
                    <p className="secondary text-sm">{m.empty}</p>
                  )}
                </fieldset>
              )}
            </AccountForm>
          </Card>
        )}
        {screen === "settings" && (
          <Card>
            <h2 className="mb-4">{m.security}</h2>
            <div className="space-y-3">
              <AccountForm locale={locale} operation="recover" />
              <AccountForm locale={locale} operation="logout" />
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
