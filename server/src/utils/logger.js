export const logger = (
    worker,
    message
) => {

    console.log(
        `[${worker}] ${message}`
    );

};