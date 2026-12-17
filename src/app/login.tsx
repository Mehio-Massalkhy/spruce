import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { InlineMessage } from '@/components/ui/InlineMessage';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/context/AppContext';
import { accountsForMode } from '@/lib/accounts';
import { colors, radii, spacing } from '@/lib/theme';
import type { LoginMode } from '@/lib/types';
import { fieldErrors, loginSchema, registerSchema } from '@/lib/validation';

const modes: { value: LoginMode; label: string; hint: string }[] = [
  { value: 'customer', label: 'Customer', hint: 'Booking a clean for your home.' },
  {
    value: 'independent',
    label: 'Independent',
    hint: 'Signing in to your own cleaner listing.',
  },
  { value: 'company', label: 'Company', hint: 'Signing in to your company and team.' },
];

function resolveMode(modeParam?: string, roleParam?: string): LoginMode {
  if (modeParam === 'customer' || modeParam === 'independent' || modeParam === 'company') {
    return modeParam;
  }
  return roleParam === 'provider' ? 'independent' : 'customer';
}

export default function LoginScreen() {
  const router = useRouter();
  const { login, register, catalog } = useApp();
  const { show } = useToast();
  const params = useLocalSearchParams<{ mode?: string; role?: string }>();

  const [view, setView] = useState<'login' | 'register'>('login');
  const [mode, setMode] = useState<LoginMode>(() => resolveMode(params.mode, params.role));
  const [name, setName] = useState('');
  const [providerName, setProviderName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const demoAccounts = accountsForMode(mode);
  const isRegister = view === 'register';

  function switchMode(nextMode: LoginMode) {
    setMode(nextMode);
    setErrors({});
    setFormError(null);
  }

  function switchView(nextView: 'login' | 'register') {
    setView(nextView);
    setErrors({});
    setFormError(null);
  }

  function useDemoAccount(accountEmail: string, accountPassword: string) {
    setEmail(accountEmail);
    setPassword(accountPassword);
    setErrors({});
    setFormError(null);
  }

  async function handleLogin() {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      setFormError('Check the highlighted fields before signing in.');
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(true);
    const response = await login(result.data.email, result.data.password, mode);
    setSubmitting(false);

    if (!response.ok) {
      setFormError(response.error);
      return;
    }

    show(
      mode === 'customer'
        ? 'Welcome back — your cleans are ready.'
        : mode === 'company'
          ? 'Welcome back to your company studio.'
          : 'Welcome back to your studio.',
    );
    router.replace(mode === 'customer' ? '/discover' : '/studio');
  }

  async function handleRegister() {
    const result = registerSchema.safeParse({ name, email, password, mode, providerName });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      setFormError('Check the highlighted fields before creating your account.');
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(true);
    const response = await register({
      name: name.trim(),
      email: result.data.email,
      password,
      role: mode === 'customer' ? 'customer' : 'provider',
      providerKind: mode === 'customer' ? undefined : mode,
      providerName: mode === 'customer' ? undefined : providerName.trim(),
    });
    setSubmitting(false);

    if (!response.ok) {
      setFormError(response.error);
      return;
    }

    show(
      mode === 'customer'
        ? 'Account created — welcome to Spruce.'
        : 'Account created — your studio is ready.',
    );
    router.replace(mode === 'customer' ? '/discover' : '/studio');
  }

  function handleSubmit() {
    if (isRegister) return handleRegister();
    return handleLogin();
  }

  return (
    <Screen contentStyle={styles.content}>
      <ScreenHeader title="" onBack={() => router.replace('/')} />

      <View style={styles.intro}>
        <Logo size="sm" />
        <AppText variant="displaySmall">
          {isRegister ? 'Create your account.' : 'Welcome back.'}
        </AppText>
        <AppText variant="body" tone="soft">
          {isRegister
            ? 'Join Spruce to book a clean — or to list your cleaning service in Beirut.'
            : 'Sign in to book a clean — or to look after your cleaning business.'}
        </AppText>
      </View>

      <View style={styles.modeSwitch}>
        <View style={styles.segment} accessibilityRole="tablist">
          {modes.map((item) => {
            const active = mode === item.value;
            return (
              <Pressable
                key={item.value}
                onPress={() => switchMode(item.value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.segmentItem, active && styles.segmentActive]}>
                <AppText
                  variant="label"
                  style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <AppText variant="caption" style={styles.modeHint}>
          {modes.find((item) => item.value === mode)?.hint}
        </AppText>
      </View>

      <View style={styles.form}>
        {isRegister ? (
          <TextField
            label="Full name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (errors.name) setErrors((current) => ({ ...current, name: '' }));
            }}
            placeholder="First and last name"
            autoCapitalize="words"
            autoComplete="name"
            error={errors.name}
            leftIcon="person-outline"
          />
        ) : null}

        {isRegister && mode !== 'customer' ? (
          <TextField
            label={mode === 'company' ? 'Company name' : 'Listing name'}
            value={providerName}
            onChangeText={(value) => {
              setProviderName(value);
              if (errors.providerName) setErrors((current) => ({ ...current, providerName: '' }));
            }}
            placeholder={
              mode === 'company' ? 'The company name clients will see' : 'The name clients will see'
            }
            autoCapitalize="words"
            error={errors.providerName}
            leftIcon="briefcase-outline"
          />
        ) : null}

        <TextField
          label="Email address"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (errors.email) setErrors((current) => ({ ...current, email: '' }));
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
          leftIcon="mail-outline"
        />

        <TextField
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            if (errors.password) setErrors((current) => ({ ...current, password: '' }));
          }}
          placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete={isRegister ? 'new-password' : 'password'}
          error={errors.password}
          leftIcon="lock-closed-outline"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
          right={
            <Pressable
              onPress={() => setShowPassword((current) => !current)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              hitSlop={8}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color={colors.muted}
              />
            </Pressable>
          }
        />

        {formError ? <InlineMessage tone="error" message={formError} /> : null}

        <Button
          label={isRegister ? 'Create account' : 'Sign in'}
          onPress={handleSubmit}
          loading={submitting}
          icon={isRegister ? 'person-add-outline' : 'arrow-forward'}
        />

        <Button
          label={
            isRegister ? 'Already have an account? Sign in' : 'New to Spruce? Create an account'
          }
          variant="quiet"
          onPress={() => switchView(isRegister ? 'login' : 'register')}
          compact
        />
      </View>

      {!isRegister ? (
        <View style={styles.demoCard}>
          <View style={styles.demoHeader}>
            <AppText variant="section">Demo access</AppText>
            <View style={styles.demoBadge}>
              <AppText variant="micro" tone="primary" style={styles.demoBadgeText}>
                Demo accounts
              </AppText>
            </View>
          </View>
          <AppText variant="small" tone="muted">
            Every demo account uses the password{' '}
            <AppText variant="small" tone="ink" style={styles.password}>
              cleanhome
            </AppText>
            . Tap “Use” to fill the form.
          </AppText>

          <View style={styles.demoList}>
            {demoAccounts.map((account) => {
              const accountProvider = account.providerId
                ? catalog.find((provider) => provider.id === account.providerId)
                : undefined;
              return (
                <View key={account.email} style={styles.demoRow}>
                  <Avatar
                    name={account.name}
                    emoji={accountProvider?.avatarEmoji}
                    uri={accountProvider?.avatarUri}
                    tone={
                      accountProvider?.avatarTone ??
                      (account.role === 'customer' ? 4 : account.providerKind === 'company' ? 2 : 0)
                    }
                    size={38}
                  />
                  <View style={styles.demoIdentity}>
                    <AppText variant="label">{account.name}</AppText>
                    <AppText variant="caption">{account.email}</AppText>
                    <AppText variant="caption" tone="muted">
                      {account.description}
                    </AppText>
                  </View>
                  <Chip
                    label="Use"
                    onPress={() => useDemoAccount(account.email, account.password)}
                  />
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      <AppText variant="caption" style={styles.footnote}>
        Your account and bookings are stored on the Spruce server. Passwords are hashed before they
        are saved.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  intro: {
    gap: spacing.sm,
  },
  modeSwitch: {
    gap: spacing.sm,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentLabel: {
    fontSize: 13,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  segmentLabelActive: {
    color: colors.white,
  },
  modeHint: {
    textAlign: 'center',
  },
  form: {
    gap: spacing.lg,
  },
  demoCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  demoBadge: {
    backgroundColor: colors.primaryTint,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  demoBadgeText: {
    fontSize: 9,
  },
  password: {
    fontWeight: '700',
  },
  demoList: {
    gap: spacing.md,
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
  },
  demoIdentity: {
    flex: 3,
    gap: 1,
  },
  footnote: {
    textAlign: 'center',
    fontSize: 11.5,
  },
});
