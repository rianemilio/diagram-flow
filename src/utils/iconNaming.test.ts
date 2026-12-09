import { describe, expect, it } from "vitest";
import {
  awsIconName,
  azureIconName,
  gcpIconName,
  gcpLegacyIconName,
} from "./iconNaming";

describe("awsIconName", () => {
  it.each([
    ["Arch_AWS-Lambda_64.svg", "AWS Lambda", "aws-lambda"],
    ["Arch_Amazon-EC2_64.svg", "Amazon EC2", "aws-ec2"],
    ["Arch_Amazon-API-Gateway_64.svg", "Amazon API Gateway", "aws-api-gateway"],
    [
      "Arch_Elastic-Load-Balancing_64.svg",
      "Elastic Load Balancing",
      "aws-elastic-load-balancing",
    ],
  ])("names %s", (file, label, slug) => {
    expect(awsIconName(file)).toEqual({ label, slug });
  });

  it.each([
    ["Arch_Amazon-Simple-Storage-Service_64.svg", "Amazon S3", "aws-s3"],
    [
      "Arch_Amazon-Simple-Storage-Service-Glacier_64.svg",
      "Amazon S3 Glacier",
      "aws-s3-glacier",
    ],
    ["Arch_Amazon-Elastic-Kubernetes-Service_64.svg", "Amazon EKS", "aws-eks"],
    ["Arch_Amazon-Simple-Queue-Service_64.svg", "Amazon SQS", "aws-sqs"],
    ["Arch_AWS-Identity-and-Access-Management_64.svg", "AWS IAM", "aws-iam"],
  ])("abbreviates %s", (file, label, slug) => {
    expect(awsIconName(file)).toEqual({ label, slug });
  });

  it("drops the light variant suffix", () => {
    expect(awsIconName("Arch_AWS-Marketplace_Light_64.svg").slug).toBe(
      "aws-marketplace",
    );
  });

  it("spells out ampersands in slugs", () => {
    expect(
      awsIconName("Arch_AWS-Elemental-Appliances-&-Software_64.svg").slug,
    ).toBe("aws-elemental-appliances-and-software");
  });
});

describe("gcpIconName", () => {
  it("uses the product folder name", () => {
    expect(gcpIconName("Cloud Run")).toEqual({
      label: "Cloud Run",
      slug: "gcp-cloud-run",
    });
  });
});

describe("azureIconName", () => {
  it("drops the file number and a leading Azure from the slug", () => {
    expect(azureIconName("10021-icon-service-Virtual-Machine.svg")).toEqual({
      label: "Virtual Machine",
      slug: "azure-virtual-machine",
    });
    expect(azureIconName("10370-icon-service-Azure-Spring-Apps.svg")).toEqual({
      label: "Azure Spring Apps",
      slug: "azure-spring-apps",
    });
  });
});

describe("gcpLegacyIconName", () => {
  it("title-cases folder names and keeps known spellings", () => {
    expect(gcpLegacyIconName("cloud_functions")).toEqual({
      label: "Cloud Functions",
      slug: "gcp-cloud-functions",
    });
    expect(gcpLegacyIconName("pubsub").label).toBe("Pub/Sub");
    expect(gcpLegacyIconName("identity-aware_proxy").label).toBe(
      "Identity-Aware Proxy",
    );
    expect(
      gcpLegacyIconName("cloud_optimization_ai_-_fleet_routing_api").label,
    ).toBe("Cloud Optimization AI Fleet Routing API");
  });
});
