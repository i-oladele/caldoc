import Head from 'expo-router/head';

import { Bullets, Heading, LegalHeader, P, Strong } from '@/components/LegalText';
import { Page } from '@/components/ui';
import { LEGAL, orPlaceholder } from '@/constants/legal';

export default function PrivacyScreen() {
  const publisher = orPlaceholder(LEGAL.publisher, 'publisher');
  const email = orPlaceholder(LEGAL.contactEmail, 'contact email');

  return (
    <Page title="Privacy policy" testID="privacy-page">
      <Head>
        <title>Privacy policy | CalDoc</title>
      </Head>
      <LegalHeader testID="privacy" />

      <P>
        CalDoc is a set of clinical calculators for healthcare professionals, published by {publisher} (“we”). This
        policy explains what information CalDoc handles, why, and your rights. We collect as little as we can: you can
        use every calculator without an account, and the values you enter into calculators never leave your device.
      </P>

      <Heading>Who is responsible for your data</Heading>
      <P>
        {publisher} is the controller of the personal data described here. Contact us about privacy at {email}.
      </P>

      <Heading>What stays on your device</Heading>
      <P>
        <Strong>Calculator inputs and results</Strong> are calculated on your device. They are not sent to us or anyone
        else, and we do not store them.
      </P>
      <P>CalDoc also saves these on your device, so the app works the way you left it:</P>
      <Bullets
        items={[
          'your favourite calculators and the ones you used recently;',
          'the units you prefer (for example µmol/L or mg/dL);',
          'that you have read the notice shown when you first open CalDoc.',
        ]}
      />
      <P>You can remove them by clearing the app’s data or your browser’s site data.</P>

      <Heading>If you create an account</Heading>
      <P>Accounts are optional. If you create one, we store:</P>
      <Bullets
        items={[
          'your name and email address;',
          'your password, stored only in a scrambled (hashed) form that cannot be turned back into the password;',
          'your role (for example doctor or pharmacist) and, if you choose, your main specialty;',
          'your favourite calculators and preferred units, so they follow you between devices.',
        ]}
      />
      <P>
        We use this only to provide your account: signing you in, keeping your favourites and units in step, and showing
        calculators for your specialty first. Our legal basis is that this is needed to provide the service you asked for.
      </P>
      <P>
        You can change your profile at any time, and delete your account from the Account page. Deleting it removes your
        profile and the favourites and units saved to it.
      </P>

      <Heading>If you send feedback</Heading>
      <P>
        Feedback contains what you write, what it is about (for example the calculator you were using), the kind of
        device (iPhone, Android or web), your email address if you give it, and a link to your account if you are signed
        in. We use it to fix problems, improve CalDoc and, if you gave an email address, to reply. Our legal basis is our
        legitimate interest in improving CalDoc. We keep feedback for up to {LEGAL.feedbackRetention}.
      </P>
      <P>
        <Strong>Please do not include information that could identify a patient.</Strong> CalDoc is not designed to hold
        patient data, and we delete feedback that contains it.
      </P>

      <Heading>What we do not do</Heading>
      <Bullets
        items={[
          'We do not show adverts.',
          'We do not sell or share your personal data for advertising.',
          'We do not use tracking cookies or analytics that follow you across apps or websites.',
        ]}
      />

      <Heading>Who processes data for us</Heading>
      <P>We use these service providers, who handle data only on our instructions:</P>
      <Bullets
        items={LEGAL.processors.map(processor => `${orPlaceholder(processor.name, 'provider')}, for ${processor.purpose}.`)}
      />
      <P>
        Like any website, our web host processes the technical details your browser sends (such as your IP address) to
        deliver pages and protect the service. Our providers may store data outside your country. Where the law requires
        it, we rely on recognised safeguards for those transfers, such as standard contractual clauses.
      </P>

      <Heading>How long we keep data</Heading>
      <Bullets
        items={[
          'Account data: until you delete your account.',
          `Feedback: up to ${LEGAL.feedbackRetention}, or until you ask us to delete it.`,
          'Data on your device: until you remove it.',
        ]}
      />

      <Heading>Security</Heading>
      <P>
        Data sent between CalDoc and our providers is encrypted in transit. Passwords are stored only in hashed form, and
        each account’s data can be read only by that account.
      </P>

      <Heading>Your rights</Heading>
      <P>
        Depending on where you live, you have the right to see the personal data we hold about you, correct it, delete
        it, receive a copy, object to or restrict how we use it, and withdraw consent. You can update or delete your
        account yourself in the app; for anything else, email {email}. We will reply within the time the law requires.
      </P>
      <P>You can also complain to a data protection regulator:</P>
      <Bullets
        items={[
          'Nigeria: the Nigeria Data Protection Commission (NDPC).',
          'United Kingdom: the Information Commissioner’s Office (ICO).',
          'European Union: the data protection authority in your country.',
          'United States: residents of some states, such as California, have rights to know, delete and correct their data, and to opt out of its sale. We do not sell personal data.',
        ]}
      />

      <Heading>Children</Heading>
      <P>CalDoc is meant for healthcare professionals and students, not children. We do not knowingly collect data from anyone under 18.</P>

      <Heading>Changes</Heading>
      <P>
        If we change this policy we will update the date at the top, and tell account holders about significant changes
        before they take effect.
      </P>
    </Page>
  );
}
