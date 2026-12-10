import { Redirect, useLocalSearchParams } from 'expo-router';

/** Older links included the category (/calculator/cardiology/abi); send them to /calculator/abi. */
export default function LegacyCalculatorRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={{ pathname: '/calculator/[id]', params: { id: String(id) } }} />;
}
