import {
  createNavigationContainerRef,
  type ParamListBase,
} from "@react-navigation/native";

/**
 * App-wide navigation handle.
 *
 * Used outside the component tree (for example by the push notification
 * response listener) where `useNavigation` is not available.
 */
export const rootNavigationRef =
  createNavigationContainerRef<ParamListBase>();
