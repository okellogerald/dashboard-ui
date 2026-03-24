IMAGE_NAME ?= temboplus-dashboard
TAG ?= latest
REGISTRY ?= docker.io
REPO ?= $(REGISTRY)/$(IMAGE_NAME)
PORT ?= 3000

.PHONY: build push run stop clean

build:
	docker build -t $(IMAGE_NAME):$(TAG) .

push: build
	docker tag $(IMAGE_NAME):$(TAG) $(REPO):$(TAG)
	docker push $(REPO):$(TAG)

run:
	docker run -d --name $(IMAGE_NAME) -p $(PORT):3000 --env-file .env $(IMAGE_NAME):$(TAG)

stop:
	docker stop $(IMAGE_NAME) && docker rm $(IMAGE_NAME)

clean:
	docker rmi $(IMAGE_NAME):$(TAG)
