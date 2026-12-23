import { Button, Fold } from "@/components/ui";
export const metadata = { title: "Page Not Found" };
export default () => <Fold tone="warm" title="Nobody's home here" lede="This page has moved or doesn't exist." actions={<><Button href="/teachers">Find a teacher</Button><Button href="/" look="quiet">Go to the home page</Button></>} />;
