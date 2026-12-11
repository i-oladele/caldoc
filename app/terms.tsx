import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { StyleSheet } from 'react-native';

import { Bullets, Heading, LegalHeader, P, Strong } from '@/components/LegalText';
import { Page } from '@/components/ui';
import { colors } from '@/constants/colors';
import { LEGAL, orPlaceholder } from '@/constants/legal';

export default function TermsScreen() {
  const publisher = orPlaceholder(LEGAL.publisher, 'publisher');
  const email = orPlaceholder(LEGAL.contactEmail, 'contact email');

  return (
    <Page title="Terms of use" testID="terms-page">
      <Head>
        <title>Terms of use | CalDoc</title>
      </Head>
      <LegalHeader testID="terms" />

      <P>
        These terms apply when you use CalDoc, the clinical calculator app and website published by {publisher} (“we”).
        By using CalDoc you agree to them. If you do not agree, please do not use CalDoc.
      </P>

      <Heading>Who CalDoc is for</Heading>
      <P>
        CalDoc is for doctors, nurses, pharmacists, other healthcare professionals and healthcare students. It is not
        for patients or the public to diagnose or treat themselves.
      </P>

      <Heading>A decision aid, not medical advice</Heading>
      <Bullets
        items={[
          'CalDoc’s calculators support clinical judgement; they do not replace it, or local guidelines, protocols or senior advice.',
          'You remain responsible for every clinical decision, including checking that a calculator applies to your patient and that its inputs and result are right.',
          'Each calculator shows the formula and published references it is based on. A score or formula is valid only for the patients it was developed in; read the notes with each result.',
          'We work hard to make the calculators accurate, but we cannot guarantee that they are free of errors or up to date with every guideline.',
        ]}
      />
      <P>
        <Strong>Do not use CalDoc in an emergency as the only basis for a decision.</Strong> If you find an error, please
        report it using “Report a problem” on the calculator, or at {email}.
      </P>

      <Heading>Your account</Heading>
      <P>
        Accounts are optional. If you create one, give accurate details, keep your password to yourself, and tell us if you
        think someone else has used your account. You can delete your account at any time from the Account page. We may
        suspend an account that is used to misuse CalDoc.
      </P>

      <Heading>Using CalDoc fairly</Heading>
      <Bullets
        items={[
          'Do not enter information that could identify a patient in feedback or anywhere CalDoc may store it.',
          'Do not try to disrupt CalDoc, access other people’s data, or use it for anything unlawful.',
          'Do not copy or republish CalDoc’s app, design or text as your own.',
        ]}
      />

      <Heading>Ownership</Heading>
      <P>
        CalDoc’s software, design and text belong to {publisher}. The clinical formulas and scores come from the
        published sources cited with each calculator and remain the work of their authors.
      </P>

      <Heading>Availability and changes</Heading>
      <P>
        CalDoc is provided as it is and as available. We may change, add or remove calculators and features, and we may
        update these terms; we will change the date at the top when we do. Continuing to use CalDoc after a change means
        you accept the updated terms.
      </P>

      <Heading>Liability</Heading>
      <P>
        To the extent the law allows, we are not liable for any loss or harm arising from use of CalDoc, including
        clinical decisions made using it. Nothing in these terms limits liability that cannot be limited by law, such as
        liability for death or personal injury caused by negligence, or for fraud, and nothing affects your rights as a
        consumer where those apply.
      </P>

      <Heading>Privacy</Heading>
      <P>
        How we handle personal data is explained in our{' '}
        <Link href="/privacy" style={styles.link}>
          privacy policy
        </Link>
        .
      </P>

      <Heading>Law and contact</Heading>
      <P>
        These terms are governed by the law of {orPlaceholder(LEGAL.governingLaw, 'governing law')}. Questions about
        them can be sent to {email}.
      </P>
    </Page>
  );
}

const styles = StyleSheet.create({
  link: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
});
