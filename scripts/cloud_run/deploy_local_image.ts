import { exec } from 'child_process';
import { google } from 'googleapis';
import { promisify } from 'util';

const execPromise = promisify(exec);

async function deployLocalImage(projectId: string, location: string, serviceId: string, imageTag: string, dockerfilePath: string = '.') {
    const auth = new google.auth.GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });

    google.options({ auth });

    const run = google.run('v2');

    console.log(`Building and pushing Docker image: ${imageTag}`);
    try {
        const { stdout, stderr } = await execPromise(`gcloud builds submit --tag ${imageTag} ${dockerfilePath}`);
        console.log('Cloud Build stdout:', stdout);
        if (stderr) {
            console.error('Cloud Build stderr:', stderr);
        }
    } catch (error) {
        console.error('Error during Cloud Build:', error);
        return;
    }

    console.log(`Deploying service ${serviceId} with image ${imageTag} to Cloud Run...`);
    try {
        const requestBody = {
            template: {
                containers: [
                    {
                        image: imageTag,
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

// // Example usage (replace with your actual project details, image tag, and Dockerfile path)
// deployLocalImage(
//     'your-gcp-project-id',
//     'us-central1',
//     'mcp-server-local-image',
//     'gcr.io/your-gcp-project-id/mcp-server-image:latest', // Replace with your desired image tag
//     '.' // Path to your Dockerfile and application context
// );


