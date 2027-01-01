

export const getISTStartOfDay = (date = new Date()) => {
    const istDateString = date.toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    return new Date(`${istDateString}T00:00:00.000+05:30`);
};
