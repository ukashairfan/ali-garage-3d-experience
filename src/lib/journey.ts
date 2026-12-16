export type JourneyStep = {
  id: string;
  /** Start and end of the step in seconds of the original video. */
  from: number;
  to: number;
  label: string;
  title: string;
  body: string;
  align: "left" | "right";
  /** Moment used as the still picture for this step. */
  still: number;
};

export const journeySteps: JourneyStep[] = [
  {
    id: "arrive",
    from: 0,
    to: 4,
    label: "Arrive",
    title: "Find your dream car with us",
    body: "Scroll to walk through a visit to Ali Garage, from the front door to the drive home.",
    align: "left",
    still: 2,
  },
  {
    id: "inside",
    from: 4,
    to: 8,
    label: "Step inside",
    title: "Step inside",
    body: "The doors open onto a bright showroom floor, with cars lined up and ready to be seen.",
    align: "right",
    still: 7,
  },
  {
    id: "welcome",
    from: 8,
    to: 12,
    label: "Welcome",
    title: "A warm welcome",
    body: "You're greeted with a handshake. Tell us what you're looking for and we'll take it from there.",
    align: "left",
    still: 10,
  },
  {
    id: "details",
    from: 12,
    to: 14.1,
    label: "Look closer",
    title: "Look closer",
    body: "Headlights, wheels, brakes, finish. Take your time with every detail before you decide.",
    align: "right",
    still: 13.3,
  },
  {
    id: "meet",
    from: 14.1,
    to: 18,
    label: "Meet your car",
    title: "Meet your car",
    body: "We walk you around the car that fits you and answer whatever you want to know.",
    align: "left",
    still: 15,
  },
  {
    id: "deal",
    from: 18,
    to: 20,
    label: "Shake on it",
    title: "Shake on it",
    body: "When it feels right, the deal is settled the simple way: face to face.",
    align: "right",
    still: 19,
  },
  {
    id: "drive",
    from: 20,
    to: 24,
    label: "Drive home",
    title: "Drive it home",
    body: "Keys in hand, lights on. You leave the forecourt in your new car.",
    align: "left",
    still: 22,
  },
  {
    id: "yours",
    from: 24,
    to: 28,
    label: "Your turn",
    title: "Your dream car is waiting",
    body: "Message or call Ali Garage in Multan to plan your visit.",
    align: "left",
    still: 27,
  },
];
