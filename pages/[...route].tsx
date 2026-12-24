import Website from "../components/Website";
import { paths, url } from "../lib/config";
export function getStaticPaths() {
  return {
    paths: [
      ...paths.map((_, i) => url(false, i)).slice(1),
      ...paths.map((_, i) => url(true, i)),
    ].map((p) => p.replace(/\/$/, "")),
    fallback: false,
  };
}
export function getStaticProps({ params }: { params: { route: string[] } }) {
  const en = params.route[0] === "en";
  return { props: { en, page: paths.indexOf(params.route[+en] || "") } };
}
export default Website;
