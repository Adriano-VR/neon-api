import { google } from 'googleapis';

async function deployMcpServer(projectId: string, location: string, serviceId: string, imageUrl: string) {
    const auth = new google.auth.GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });


    google.options({ auth: auth });

    const run = google.run('v2');

    try {
        const requestBody = {
            template: {
                containers: [
                    {
                        image: imageUrl,
                    },
                ],
            },
        };

        const response = await run.projects.locations.services.create({
            parent: `projects/${projectId}/locations/${location}`,
            serviceId: serviceId,
            requestBody: requestBody,
        });

        console.log('Service deployed successfully:', response.data);
    } catch (error) {
        console.error('Error deploying service:', error);
    }
}

// // Example usage (replace with your actual project details and image URL)
// deployMcpServer('your-gcp-project-id', 'us-central1', 'mcp-server-test', 'gcr.io/cloudrun/hello');


